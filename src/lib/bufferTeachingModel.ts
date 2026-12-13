export type BufferType = 'hydraulic' | 'spring';
export type BufferFault = 'healthy' | 'stroke' | 'damping' | 'sensor';
export function bufferTeachingModel(mass: number, speed: number, type: BufferType, fault: BufferFault) {
  const energy = .5 * mass * speed ** 2;
  const capacity = fault === 'stroke' ? .3 : fault === 'damping' && type === 'hydraulic' ? .2 : .8;
  const transferred = Math.min(energy, capacity);
  const residual = Math.max(0, energy - capacity);
  const outcome = residual > .00001 ? 'capacity' : fault === 'sensor' ? 'sensor' : 'nominal';
  return { energy, capacity, transferred, residual, outcome };
}
