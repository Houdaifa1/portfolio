export const netpractice = [
  ['How to solve a level', [
    { steps: [
      'Find the values you cannot change. They decide the rest.',
      'Look at each cable. Everything on it needs the same mask and the same network.',
      'Give every device an address between the first and the last host of that network, and use each address once.',
      'Set the default route of a machine to the address of the router on its own cable.',
      'Check the way back. The internet and every router need a route to your networks too.',
    ] },
  ]],
  ['Same cable, same network', [
    'Two machines on one cable can talk only when their addresses are in the same network. The mask decides that: with /24 the first three numbers must match, and with /30 only two addresses are left for machines.',
    { table: [
      ['Prefix', 'Mask', 'Machines', 'A new network every'],
      ['/24', '255.255.255.0', '254', '256'],
      ['/25', '255.255.255.128', '126', '128'],
      ['/26', '255.255.255.192', '62', '64'],
      ['/27', '255.255.255.224', '30', '32'],
      ['/28', '255.255.255.240', '14', '16'],
      ['/29', '255.255.255.248', '6', '8'],
      ['/30', '255.255.255.252', '2', '4'],
    ] },
  ]],
  ['An example by hand', [
    'Take 192.168.1.77 with the mask 255.255.255.224.',
    { steps: [
      '256 minus 224 is 32, so a new network starts every 32 addresses: 0, 32, 64, 96.',
      '77 is between 64 and 96, so the network is 192.168.1.64.',
      'The broadcast is the last address before the next network: 192.168.1.95.',
      'Machines can use 192.168.1.65 to 192.168.1.94.',
    ] },
    'Write the address in the calculator above with /27 and compare.',
  ]],
  ['Two addresses you cannot use', [
    'The first address of a network is its name and the last one is the broadcast. A machine with either of them does not work. For 192.168.1.10/24 those are 192.168.1.0 and 192.168.1.255.',
  ]],
  ['Routers and default routes', [
    'Every side of a router belongs to a different network, and those networks must not overlap. A machine sends what it does not know to its default route, which has to be the address of the router on its own cable.',
    'A route has two parts: where the packet wants to go, and the next router that takes it there. `0.0.0.0/0` means everywhere.',
  ]],
  ['The way back', [
    'A packet that arrives still needs an answer. The internet needs a route back to your network, and one route can cover several networks when their addresses sit side by side. For example, 10.0.0.0/25 and 10.0.0.128/25 are both inside 10.0.0.0/24.',
  ]],
  ['Private addresses', [
    'Three ranges are only for private networks, and the internet does not route them: 10.0.0.0/8, 172.16.0.0/12, and 192.168.0.0/16. Do not use them on a side that has to be reached from the internet.',
  ]],
];
