const assert = require("node:assert/strict")
const { execFileSync } = require("node:child_process")
const { mkdtempSync, rmSync, writeFileSync } = require("node:fs")
const { createRequire } = require("node:module")
const path = require("node:path")
const test = require("node:test")
const { getResolvedPlugins } = require("@medusajs/framework/utils")
const manifest = require("../package.json")

test("Medusa discovers the module and subscriber from the npm tarball", async (t) => {
  const root = path.join(__dirname, "..")
  const consumer = mkdtempSync(path.join(root, ".package-test-"))
  t.after(() => rmSync(consumer, { recursive: true, force: true }))
  const packed = execFileSync(
    "npm",
    ["pack", "--json", "--ignore-scripts", "--pack-destination", consumer],
    { cwd: root, encoding: "utf8" }
  )
  const [archive] = Object.values(JSON.parse(packed))
  const consumerManifest = path.join(consumer, "package.json")
  writeFileSync(consumerManifest, JSON.stringify({ private: true }))
  // The fixture inherits the repo's installed Medusa peer from its parent.
  execFileSync(
    "npm",
    [
      "install",
      "--offline",
      "--legacy-peer-deps",
      "--ignore-scripts",
      "--no-audit",
      "--no-fund",
      path.join(consumer, archive.filename),
    ],
    { cwd: consumer }
  )
  const load = createRequire(consumerManifest)
  const { ga4Plugins } = load(manifest.name)
  const plugins = ga4Plugins({
    GA4_MEASUREMENT_ID: "test",
    GA4_API_SECRET: "test",
  })
  const [plugin] = await getResolvedPlugins(consumer, { plugins })
  assert.equal(plugin.name, manifest.name)
  assert.equal(plugin.modules.length, 1)
  assert.ok(load(plugin.modules[0].resolve).default)
  assert.equal(
    typeof load(path.join(plugin.resolve, "subscribers/commerce")).default,
    "function"
  )
  assert.ok(archive.files.some(({ path }) => "./" + path === manifest.types))
})
