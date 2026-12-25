// Signed literals represent a candidate move (+id) or its absence (-id).
// Multiple boards can share the same engine for "choose exactly N" clues.
export const range = (length: number) => Array.from({ length }, (_, i) => i)

interface Rule {
  ids: number[]
  min: number
  max: number
}

export class Constraints {
  private links: number[][] = [[]]
  private rules: Rule[] = []
  private decisions = 0
  private trail: number[] = []
  private values = new Int8Array(0)

  variable() {
    this.links.push([])
    return this.links.length - 1
  }

  count(ids: number[], min = 1, max = min) {
    const index = this.rules.push({ ids, min, max }) - 1
    for (const id of ids) this.links[Math.abs(id)].push(index)
  }

  private assign(id: number, queue: Set<number>) {
    const key = Math.abs(id)
    this.values[key] = Math.sign(id)
    this.trail.push(key)
    for (const index of this.links[key]) queue.add(index)
  }

  private propagate(queue: Set<number>) {
    for (const index of queue) {
      queue.delete(index)
      const { ids, min, max } = this.rules[index]
      let yes = 0, open = 0
      for (const id of ids) {
        const value = this.values[Math.abs(id)] * id
        if (value === 0) open++
        if (value > 0) yes++
      }
      if (yes > max || yes + open < min) return false
      if (open && (yes === max || yes + open === min)) {
        for (const id of ids) {
          if (!this.values[Math.abs(id)]) this.assign(yes === max ? -id : id, queue)
        }
      }
    }
    return true
  }

  private choose() {
    let candidate = 0, best = Infinity
    for (const { ids, min } of this.rules) {
      if (!min) continue
      let needed = min, open = 0, first = 0
      for (const id of ids) {
        const value = this.values[Math.abs(id)] * id
        if (value > 0) needed--
        else if (!value) {
          open++
          if (!first) first = id
        }
      }
      if (needed > 0 && open < best) {
        best = open
        candidate = first
      }
    }
    if (candidate) return candidate
    // Optional moves (e.g. extra lights) are omitted if no rule needs them.
    for (let i = 1; i < this.values.length; i++) if (!this.values[i]) return -i
    return 0
  }

  solve(accept: (chosen: ReadonlySet<number>) => boolean) {
    this.values = new Int8Array(this.links.length)
    const visit = (queue: Set<number>): boolean => {
      if (++this.decisions > 25000 || !this.propagate(queue)) return false
      const next = this.choose()
      if (!next) return accept(new Set(this.trail.filter(i => this.values[i] === 1)))
      const start = this.trail.length
      for (const id of [next, -next]) {
        const pending = new Set<number>()
        this.assign(id, pending)
        if (visit(pending)) return true
        while (this.trail.length > start) this.values[this.trail.pop()!] = 0
      }
      return false
    }
    return visit(new Set(this.rules.keys()))
  }
}
