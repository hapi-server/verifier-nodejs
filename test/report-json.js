const assert = require('assert').strict
const { report, writeNote } = require('../report')

function checkJSON (failureOptions) {
  const url = 'https://example.org/hapi/catalog'
  const info = 'https://example.org/hapi/info?id=sample'
  const chunks = []
  let endings = 0
  const request = {
    opts: { output: 'json', version: '3.1' },
    res: {
      write (chunk) { chunks.push(chunk) },
      end (chunk) {
        chunks.push(chunk)
        endings++
      }
    }
  }

  report(request, url)
  writeNote('Testing HAPI 2 syntax', '', request.res, request.opts.output)
  report(request, url, { error: false })
  report(request, info, { error: true }, { warn: true })
  assert.equal(report(request, info, { error: true }, failureOptions), false)
  if (!failureOptions.abort) report(request)

  assert.equal(endings, 1)
  // Include every write, so an HTML prefix or suffix cannot go unnoticed.
  assert.deepEqual(JSON.parse(chunks.join('')), {
    passes: [{ error: false, url }],
    warns: [{ error: true, url: info }],
    fails: [{ error: true, url: info }]
  })
}

checkJSON({ stop: true })
checkJSON({ abort: true })
