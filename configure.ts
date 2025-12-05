/*
|--------------------------------------------------------------------------
| Configure hook
|--------------------------------------------------------------------------
|
| The configure hook is called when someone runs "node ace configure <package>"
| command. You are free to perform any operations inside this function to
| configure the package.
|
| To make things easier, you have access to the underlying "ConfigureCommand"
| instance and you can use codemods to modify the source files.
|
*/

import { stubsRoot } from './stubs/main.js'
import ConfigureCommand from '@adonisjs/core/commands/configure'
import { execSync } from 'node:child_process'

export async function configure(_command: ConfigureCommand) {
  try {
    execSync('node ace add @adonisjs/drive', { stdio: 'inherit' })
    _command.logger.success('Installed & configured @adonisjs/drive')
  } catch (error) {
    _command.logger.warning('@adonisjs/drive appears to already be installed, skipping.')
  }

  const codemods = await _command.createCodemods()

  await codemods.makeUsingStub(stubsRoot, 'migrations/create_db.stub', {
    prefix: Date.now(),
  })

  _command.logger.success('Published mediable migration')

  await codemods.updateRcFile((rcFile) => {
    rcFile.addProvider('@chadborghini/adonisjs-mediable/mediable_provider')
  })

  _command.logger.success('Registered MediableProvider')

  _command.logger.success('Mediable package configured successfully!')
}
