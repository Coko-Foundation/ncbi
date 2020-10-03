const forever = require('forever-monitor')

const child = new forever.Monitor(`${__dirname}/kafka.js`, {
  args: [],
  max: 10,
  silent: false,
})

child.on('exit', () => {
  console.log('kafka consumer restart 10 times but exited')
})

child.on('start', () => {
  console.log(`Forever start script`)
})

child.on('restart', () => {
  console.error(`Forever restarting script for ${child.times} time`)
})

child.start()
