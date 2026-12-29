export function getActions(instance) {
	return {
		power_off: {
			name: 'Power off',
			options: [],
			callback: () => instance.device?.setPower(false),
		},
		power_on: {
			name: 'Power on',
			options: [],
			callback: () => instance.device?.setPower(true),
		},
	}
}
