# @chadborghini/adonisjs-mediable

A lightweight, flexible media attachment system for AdonisJS 6+.  
Inspired by Laravel Media Library, rewritten for AdonisJS with TypeScript.

This package provides:

- `hasMedia()` model mixin  
- Media uploading & storage  
- Automatic file naming  
- Media tagging  
- Query helpers (`media()`, `firstMedia()`, etc.)  
- Full TypeScript support  
- Extendable uploader class  
- Works with any Drive disk (local, s3, etc.)  

---

## 🚀 Installation

### 1. Install via npm

```sh
npm install @chadborghini/adonisjs-mediable
```

### 2. Configure the package
```sh
node ace configure @chadborghini/adonisjs-mediable
```
This will:

Publish migration files

Register service provider

### 3. Run migration
```sh
node ace migration:run
```
### 4. Configure your model
```ts
import { compose } from '@adonisjs/core/helpers'
import { BaseModel } from '@adonisjs/lucid/orm'
import { MediableMorphMap, hasMedia } from '@chadborghini/adonisjs-mediable'
import { MediableModelInterface } from '@chadborghini/adonisjs-mediable/types'

@MediableMorphMap('products')
export default class Product extends compose(BaseModel, hasMedia()) implements MediableModelInterface {
  getModelId() {
    return this.id
  }
}
```

### Usage
```ts
import { MediaUploader } from '@chadborghini/adonisjs-mediable'

const file = request.file('image')

const media = await MediaUploader
  .fromSource(file)
  .toDestination('public', 'products')
  .upload()

product.attachMedia(media, 'thumbnail')
```

Retrieve Media
```ts
const files = await product.media()
const images = await product.media('thumbnail')
const image = await product.firstMedia('thumbnail')
```
Remove Media
```ts
await product.detachMedia(mediaId)
```

