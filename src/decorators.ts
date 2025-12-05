import { morphMap, getClassPath as baseGetClassPath } from '@holoyan/morph-map-js'

export function MediableMorphMap(alias: string) {
  return function <T extends { new (...args: any[]): {} }>(target: T) {
    morphMap.set(alias, target)

    target.prototype.__morphMapName = alias
  }
}

export function getClassPath<T extends { new (...args: any[]): {} }>(clazz: T): string {
  return baseGetClassPath(clazz)
}
