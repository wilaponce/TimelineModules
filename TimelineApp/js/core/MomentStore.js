import { Moment } from './Moment.js';

export class MomentStore {
  constructor(initialMoments = []) {
    this.set(initialMoments);
  }

  set(nextMoments = []) {
    const list = Array.isArray(nextMoments) ? nextMoments : [];
    this.moments = list.map((item, index) => Moment.from(item, index));
    window.moments = this.moments;
    return this.moments;
  }

  getAll() {
    return this.moments;
  }

  add(momentLike = {}) {
    const nextId = this.moments.length ? Math.max(...this.moments.map((m) => Number(m.id) || 0)) + 1 : 0;
    const nextZ = this.moments.length ? Math.max(...this.moments.map((m) => Number(m.z) || 0)) + 400 : 300;
    const side = this.moments.length % 2 === 0 ? -1 : 1;
    const moment = Moment.from({ id: nextId, z: nextZ, side, ...momentLike }, nextId);
    this.moments.push(moment);
    window.moments = this.moments;
    return moment;
  }

  findById(id) {
    return this.moments.find((moment) => moment.id === id) || null;
  }

  getVisible(cameraZ, depth) {
    return this.moments
      .map((moment) => ({ moment, dz: moment.z - cameraZ }))
      .filter((entry) => entry.dz > depth.zNear && entry.dz < depth.zFar)
      .sort((a, b) => b.moment.z - a.moment.z);
  }
}
