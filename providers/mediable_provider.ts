// src/providers/taggable_provider.ts

import type { ApplicationService } from '@adonisjs/core/types'
import { morphMap, MorphMapManager } from '@holoyan/morph-map-js'

import { Mcl, MclManager } from '../src/mcl.js'
import ModelManager from '../src/model_manager.js'

import Media from '../src/models/media.js'
import Mediable from '../src/models/mediable.js'

// ✔ This stays exactly as is
declare module '@adonisjs/core/types' {
  export interface ContainerBindings {
    mediableMorphMap: MorphMapManager
    mclModelManager: ModelManager
    mcl: MclManager
  }
}

export default class TaggableProvider {
  constructor(protected app: ApplicationService) {}

  /**
   * Register into IoC container
   */
  register() {
    /**
     * Register global morphMap so decorators work
     */
    this.app.container.singleton('mediableMorphMap', () => morphMap)

    /**
     * Register the Tcl ModelManager
     */
    this.app.container.singleton('mclModelManager', () => {
      const manager = new ModelManager()

      // Register internal models
      manager.setModel('media', Media)
      manager.setModel('mediable', Mediable)

      return manager
    })

    /**
     * Register the singleton TclManager instance
     */
    this.app.container.singleton('mcl', () => Mcl)
  }

  /**
   * Boot phase — wire dependencies into TclManager
   */
  async boot() {
    const modelManager = await this.app.container.make('mclModelManager')
    const map = await this.app.container.make('mediableMorphMap')

    // Inject dependencies into TclManager (ACL-style)
    MclManager.setModelManager(modelManager)
    MclManager.setMorphMap(map)
  }
}
