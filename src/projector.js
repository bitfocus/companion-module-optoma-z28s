import { InstanceStatus, TelnetHelper } from '@companion-module/base'

const WONT = 252
const DONT = 254

export class Projector {
	#telnet
	#events

	/**
	 * @param {{ host: string }} options
	 * @param {{ onStatus: Function, onLog: Function }} events
	 */
	constructor({ host }, events) {
		this.#events = events
		if (!host) {
			events.onStatus(InstanceStatus.BadConfig, 'Enter the address of the projector')
			return
		}
		events.onStatus(InstanceStatus.Connecting)
		this.#telnet = new TelnetHelper(host, 23)
		this.#telnet.on('status_change', (status, message) => events.onStatus(status, message))
		this.#telnet.on('error', (err) => events.onStatus(InstanceStatus.ConnectionFailure, err.message))
		this.#telnet.on('data', (data) => events.onLog('debug', `Received: ${data}`))
		this.#telnet.on('iac', (command, option) => {
			if (command === 'DO') this.#write(Buffer.from([255, WONT, option]))
			if (command === 'WILL') this.#write(Buffer.from([255, DONT, option]))
		})
	}

	destroy() {
		this.#telnet?.destroy()
	}

	setPower(on) {
		// Projector 00 is every projector, command 00 is power
		this.#write(`~0000 ${on ? 1 : 0}\r`)
	}

	#write(data) {
		if (!this.#telnet?.isConnected) {
			this.#events.onLog('warn', 'Not connected, so the command was not sent')
			return
		}
		this.#telnet.sendAsync(data).catch((err) => this.#events.onLog('warn', `Command failed: ${err.message}`))
	}
}
