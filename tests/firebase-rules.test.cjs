// Run only with the two local emulators in firebase.json, never a live project.
const { test } = require('node:test')
const assert = require('node:assert/strict')
const { initializeApp, deleteApp } = require('firebase/app')
const rt = require('firebase/database')
const fs = require('firebase/firestore')
const crypto = require('node:crypto')
const projectId = 'demo-mind-check'
const id = () => crypto.randomUUID().replaceAll('-', '').slice(0,6).toUpperCase()
const code = id()
const path = 'rooms/' + code
const profiles = ['host','guest','other',null].map(label => {
  const app = initializeApp({ projectId, databaseURL: 'https://' + projectId + '-default-rtdb.firebaseio.com' }, label || 'public')
  const uid = label && label + code
  const options = uid ? { mockUserToken: { sub: uid, user_id: uid } } : {}
  const db = rt.getDatabase(app)
  rt.connectDatabaseEmulator(db, '127.0.0.1', 19174, options)
  const store = fs.getFirestore(app)
  fs.connectFirestoreEmulator(store, '127.0.0.1', 18174, options)
  return { app, uid, store, ref: p => rt.ref(db, p), doc: p => fs.doc(store,p) }
})
const [host, guest, other, anon] = profiles
const denied = fn => assert.rejects(fn, err => /permission.denied/i.test(String(err.code) + ' ' + err.message))
const player = isHost => ({ isHost, displayName: isHost ? 'Host' : 'Guest', online: true, isReady: true })
const room = {
  metadata: { hostId: host.uid, status: 'waiting', timeLimit: 180, difficulty: 'Easy', selectedGames: ['flip'], gameType: 'flip', format: 'Best of 3', createdAt: rt.serverTimestamp() },
  players: { [host.uid]: player(true) },
}
const join = client => rt.update(client.ref(path), { guestId: client.uid, ['players/'+client.uid]: player(false) })
const chat = 'roomChats/'+code+'/'+guest.uid
const readChat = client => rt.get(rt.query(client.ref(chat), rt.orderByKey(), rt.limitToLast(50)))
const send = (client, senderId, text) => rt.push(client.ref(chat), { senderId, text, timestamp: rt.serverTimestamp() })
const transaction = async (client, change) => {
  const stop = rt.onValue(client.ref(path), () => {})
  try {
    await rt.get(client.ref(path))
    const result = await rt.runTransaction(client.ref(path), current => change(current), { applyLocally:false })
    assert.ok(result.committed)
  } finally { stop() }
}

test('Rules on isolated emulators', {timeout: 60000}, async t => {
  t.after(async () => { await Promise.all(profiles.map(p=>deleteApp(p.app))) })
  await t.test('Only owner can access private saves and update presence', async () => {
    const session = 'users/'+host.uid+'/solo_sessions/sample'
    await rt.set(host.ref(session), { completed:false })
    await denied(() => rt.get(guest.ref(session)))
    await denied(() => rt.get(anon.ref(session)))
    await denied(() => rt.set(guest.ref(session), null))
    const presence = 'presence/'+host.uid
    await rt.set(host.ref(presence), { status:'online', lastChanged:rt.serverTimestamp() })
    assert.equal((await rt.get(guest.ref(presence))).val().status,'online')
    await denied(() => rt.get(anon.ref(presence)))
    await denied(() => rt.remove(guest.ref(presence)))
  })
  await t.test('Create a lobby, deliver a private invite and reserve exactly two seats', async () => {
    await denied(() => rt.set(anon.ref(path),room))
    await rt.set(host.ref(path),room)
    await rt.update(host.ref(path+'/metadata'), { difficulty:'Medium' })
    await denied(() => rt.get(other.ref('rooms')))
    await denied(() => rt.get(other.ref(path)))
    assert.ok((await rt.get(guest.ref(path+'/metadata'))).exists())
    const invite = 'invites/' + guest.uid
    const data = {roomCode:code, senderId:host.uid,senderName:'Host',timestamp:rt.serverTimestamp()}
    await denied(() => rt.set(other.ref(invite), data))
    await rt.set(host.ref(invite), data)
    assert.ok((await rt.get(guest.ref(invite))).exists())
    await denied(() => rt.get(other.ref(invite)))
    await rt.remove(guest.ref(invite))
    await join(guest)
    await denied(() => join(other))
    await denied(() => rt.update(guest.ref(path+'/metadata'), {timeLimit: 20}))
    await denied(() => rt.update(guest.ref(path+'/players/'+host.uid), {isReady:false}))
    await denied(() => rt.remove(guest.ref(path)))
  })
  await t.test('Only participants can read or send chat as themselves', async () => {
    await send(host,host.uid,'Hello')
    assert.equal((await readChat(guest)).size,1)
    await denied(() => readChat(other))
    await denied(() => send(other,other.uid,'Hello'))
    await denied(() => send(guest,host.uid,'Hello'))
    await denied(() => send(guest,guest.uid,'x'.repeat(501)))
    await send(guest,guest.uid,'Hello')
    assert.equal((await readChat(host)).size,2)
  })
  await t.test('Host starts, guest scores, both ready, host advances and accepts a rematch', async () => {
    const initial = { seed: {gameType:'flip',timeLimit:180}, startedAt:Date.now()-8000,
      roundScores: {format:3, currentRound:1, gamesSequence:['flip','flip','flip'],scores:{[host.uid]:0,[guest.uid]:0}} }
    const start = current=>({...current,state:initial,metadata:{...current.metadata,status:'playing'}})
    await denied(() => transaction(guest,start))
    await transaction(host,start)
    await denied(() => rt.update(other.ref(path+'/players/'+host.uid), {online:false}))
    await denied(() => rt.set(other.ref(path+'/guestId'), other.uid))
    const score = current => {
      current.state.result = {winner:guest.uid, reason:'solved',round:current.state.roundScores.currentRound,endedAt:Date.now()}
      current.state.roundScores.scores[guest.uid]++
      return current
    }
    await transaction(guest,score)
    await denied(() => transaction(guest,score))
    for(const p of [host,guest]) await rt.update(p.ref(path+'/players/'+p.uid),{readyForNext:true})
    await transaction(host,current=>{
      delete current.state.result
      current.state.roundScores.currentRound++
      current.state.startedAt = Date.now()-6000
      for(const p of [host,guest])current.players[p.uid].readyForNext=false
      return current
    })
    await transaction(guest,current=>{
      current.metadata.status='finished'
      current.state.winnerId=guest.uid
      return score(current)
    })
    for(const p of [host,guest]) await rt.update(p.ref(path+'/players/'+p.uid),{wantsRematch:true})
    await transaction(host,current=>{
      delete current.state
      current.metadata.status='waiting'
      for(const p of [host,guest])current.players[p.uid].wantsRematch=false
      return current
    })
    await rt.update(guest.ref(path),{guestId:null,['players/'+guest.uid]:null})
    await denied(() => readChat(guest))
    await rt.remove(host.ref(path))
  })
  await t.test('Firestore supports own stats and limited search, blocks unrelated writes', async () => {
    const user='users/'+host.uid
    await fs.setDoc(host.doc(user),{friendCode:code})
    await fs.runTransaction(host.store, async tr=>{
      await tr.get(host.doc(user))
      tr.set(host.doc(user),{totalMatches:fs.increment(1)},{merge:true})
    })
    await denied(()=>fs.getDoc(anon.doc(user)))
    await denied(()=>fs.updateDoc(other.doc(user),{totalMatches:3}))
    const users=fs.collection(guest.store,'users')
    await denied(()=>fs.getDocs(users))
    assert.equal((await fs.getDocs(fs.query(users,fs.where('friendCode','==',code),fs.limit(1)))).size,1)
  })
  await t.test('Requests are private, only the receiver can accept and create reciprocal friendships', async () => {
    const req='friend_requests/'+code
    const sender='users/'+host.uid+'/friends/'+guest.uid
    const receiver='users/'+guest.uid+'/friends/'+host.uid
    const request={senderId:host.uid,receiverId:guest.uid,timestamp:fs.serverTimestamp(),status:'pending'}
    await denied(()=>fs.setDoc(other.doc(req),request))
    await fs.setDoc(host.doc(req),request)
    await denied(()=>fs.getDoc(other.doc(req)))
    await denied(()=>fs.updateDoc(host.doc(req),{status:'accepted'}))
    await denied(()=>fs.setDoc(guest.doc(sender),{uid:guest.uid,requestId:code,addedAt:fs.serverTimestamp()}))
    const batch=fs.writeBatch(guest.store)
    batch.update(guest.doc(req),{status:'accepted'})
    batch.set(guest.doc(sender),{uid:guest.uid,requestId:code,addedAt:fs.serverTimestamp()})
    batch.set(guest.doc(receiver),{uid:host.uid,requestId:code,addedAt:fs.serverTimestamp()})
    await batch.commit()
    assert.ok((await fs.getDoc(host.doc(sender))).exists())
    await denied(()=>fs.getDoc(other.doc(receiver)))
  })
})
