const child = require('child_process')

const id = 'DEAMONIZED'

const deamonize = opts => {
  if (id in process.env) {
    delete process.env[id]
  } else {
    opts = opts || {}
    const o = Object.assign(
      {
        arguments: process.argv.slice(2),
        cwd: process.cwd(),
        detached: true,
        env: Object.assign(process.env, opts.env, { [id]: '1' }),
        exitCode: 0,
        node: process.execPath,
        script: process.argv[1],
        stdio: 'ignore',
      },
      opts,
    )
    child.spawn(o.node, [o.script].concat(o.arguments), o).unref()
    process.exit(o.exitCode)
  }
}

deamonize({
  script: `${__dirname}/kafka.js`,
  stdio: 'inherit',
})
module.exports = deamonize
