import assert from 'node:assert/strict'
import { once } from 'node:events'
import net from 'node:net'
import { test } from 'node:test'
import { Projector } from '../src/projector.js'

test('reports the connection and sends the power commands', async (t) => {
	let received = ''
	const server = net.createServer((socket) => socket.on('data', (data) => (received += data)))
	server.listen(0, '127.0.0.1')
	await once(server, 'listening')

	const { connect } = net.Socket.prototype
	t.mock.method(net.Socket.prototype, 'connect', function (_port, host) {
		return connect.call(this, server.address().port, host)
	})
	const connected = Promise.withResolvers()
	const projector = new Projector(
		{ host: '127.0.0.1' },
		{ onStatus: (status) => status === 'ok' && connected.resolve(), onLog: () => {} },
	)
	t.after(() => {
		projector.destroy()
		server.close()
	})
	await connected.promise
	projector.setPower(true)
	projector.setPower(false)
	await t.waitFor(() => assert.equal(received, '~0000 1\r~0000 0\r'))
})
