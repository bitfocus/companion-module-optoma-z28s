export function getConfigFields() {
	return [
		{
			type: 'textinput',
			id: 'host',
			label: 'Address of the projector',
			width: 12,
			default: '192.168.0.1',
			minLength: 1,
		},
	]
}
