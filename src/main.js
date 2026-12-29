import { InstanceBase } from '@companion-module/base'
import { getActions } from './actions.js'
import { getConfigFields } from './config.js'
import { Projector } from './projector.js'
import { UpgradeScripts } from './upgrades.js'

export { UpgradeScripts }

export default class OptomaInstance extends InstanceBase {
	/** @type {Projector | undefined} */
	device

	async init(config) {
		this.setActionDefinitions(getActions(this))
		await this.configUpdated(config)
	}

	async configUpdated(config) {
		await this.destroy()
		this.device = new Projector(
			{ host: config.host },
			{
				onStatus: (status, message) => this.updateStatus(status, message),
				onLog: (level, message) => this.log(level, message),
			},
		)
	}

	async destroy() {
		this.device?.destroy()
		this.device = undefined
	}

	getConfigFields() {
		return getConfigFields()
	}
}
