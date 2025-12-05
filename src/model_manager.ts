import { MclModelManagerBindings, MclModelManagerInterface } from './types.js'

export default class ModelManager {
  private models: MclModelManagerInterface = {}

  setModel<Binding extends keyof MclModelManagerBindings>(
    key: Binding,
    className: MclModelManagerBindings[Binding]
  ) {
    this.models[key] = className
  }

  has(key: string) {
    return key in this.models
  }

  getModel<Binding extends keyof MclModelManagerBindings>(
    key: Binding
  ): MclModelManagerBindings[Binding] {
    if (key in this.models) {
      return this.models[key]!
    }

    throw new Error('Model not defined for key: ' + key)
  }
}
