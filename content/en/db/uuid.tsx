import { Code } from "@/components/Code";
import { Flow } from "@/components/Flow";

export default function UuidPage() {
  return (
    <div className="wrap">
      <nav className="toc" aria-label="UUID contents">
        <div className="label">Contents</div>
        <ol>
          <li><a href="#uu-layout"><span>01</span>The 128-bit layout</a></li>
          <li><a href="#uu-versions"><span>02</span>Versions</a></li>
          <li><a href="#uu-evolution"><span>03</span>Why v6 and v7</a></li>
          <li><a href="#uu-pk"><span>04</span>As a primary key</a></li>
          <li><a href="#uu-keyset"><span>05</span>UUID and keyset pagination</a></li>
          <li><a href="#uu-storage"><span>06</span>Storage and generating in code</a></li>
        </ol>
      </nav>
      <main>
        <header className="hero">
          <div className="eyebrow">database · identifiers</div>
          <h1>UUID: versions and how to choose</h1>
          <p className="lede">A UUID (Universally Unique Identifier) is a <b>128-bit</b> number used to create IDs without a central allocator. Every version is 16 bytes long; the versions differ only in <b>how the bits inside are used</b>. The current standard is RFC 9562 (May 2024), which replaces RFC 4122 (2005).</p>
        </header>

        <section id="uu-layout">
          <h2><span className="n">01</span>The 128-bit layout</h2>
          <p>128 bits = <b>16 bytes</b>. <b>4 bits</b> hold the version number and <b>2 bits</b> hold the variant (the standard layout), leaving <b>122 bits</b> of data. The text form has 32 hex digits and 4 hyphens, <b>36 characters</b> in total.</p>
          <Code lang="text">{`xxxxxxxx-xxxx-Vxxx-Nxxx-xxxxxxxxxxxx
             ^    ^
             |    +-- the first 2 bits of N are the variant (RFC 9562: 10xx → 8, 9, a, b)
             +------- V is the version number (4 = v4, 7 = v7, ...)`}</Code>
          <div className="note tip">The first character of the third group tells you the version. <code>f3a1c2d4-…-<b>4</b>9d2-…</code> is v4 and <code>018f…-<b>7</b>…</code> is v7.</div>
        </section>

        <section id="uu-versions">
          <h2><span className="n">02</span>Versions</h2>
          <div className="tbl">
            <table>
              <thead>
                <tr><th>Version</th><th>How it is made</th><th>Layout of the 122 bits</th><th>Use when</th></tr>
              </thead>
              <tbody>
                <tr><td className="m">v1</td><td>Timestamp + MAC address</td><td>60 timestamp + 14 clock seq + 48 node</td><td>Legacy systems. Leaks the MAC, and the time bytes are scrambled so it does not sort</td></tr>
                <tr><td className="m">v3</td><td>MD5 hash of namespace + name</td><td>122 bits taken from the hash</td><td>A fixed ID from a string (legacy)</td></tr>
                <tr><td className="m">v4</td><td>Random</td><td>122 random bits</td><td>General-purpose ID, the most common</td></tr>
                <tr><td className="m">v5</td><td>SHA-1 hash of namespace + name</td><td>122 bits taken from the hash (truncated)</td><td>A fixed ID from a string</td></tr>
                <tr><td className="m">v6</td><td>Like v1 with the bytes reordered</td><td>60 timestamp + 14 clock seq + 48 node</td><td>Upgrading from v1</td></tr>
                <tr><td className="m">v7</td><td>Millisecond timestamp + random</td><td>48 timestamp + 74 random</td><td>New IDs that should sort by time</td></tr>
                <tr><td className="m">v8</td><td>Vendor-defined</td><td>custom</td><td>A custom format</td></tr>
              </tbody>
            </table>
          </div>
          <p>v2 (DCE Security) is almost never used. Checking v7: 48 + 12 + 62 = 122 bits, where 12 + 62 = 74 random bits (two chunks on either side of the version and variant fields).</p>
        </section>

        <section id="uu-evolution">
          <h2><span className="n">03</span>Why v6 and v7</h2>
          <Flow id="uu1" label="How UUID versions developed" steps={[
            { title: "v1", sub: "has time, leaks MAC" },
            { title: "v3 / v5", sub: "hash of a name" },
            { title: "v4", sub: "random", hl: true },
            { title: "v6", sub: "sortable v1" },
            { title: "v7", sub: "ms + random", hl: true },
          ]} caption="Not a straight line: v3/v5 solve fixed IDs from a name, v4 solves simple IDs that leak nothing, v6/v7 return to the idea of having time but fix the flaws of v1." />
          <ul className="plain">
            <li><b>v1</b> has a timestamp but the low part of the time comes first, so sorting the string does not give time order. It also embeds the MAC address, which leaks information about the machine.</li>
            <li><b>v4</b> became the default because it is simple: only random numbers, nothing leaked, no coordination between machines. The price is that IDs have no order.</li>
            <li><b>v6</b> keeps the data of v1 but reorders the bytes so it sorts. Mainly for moving off v1.</li>
            <li><b>v7</b> puts a Unix millisecond timestamp in the first 48 bits and random bits after. Sorting by ID is sorting by creation time, and no MAC is leaked. It is the recommended choice for new systems.</li>
          </ul>
        </section>

        <section id="uu-pk">
          <h2><span className="n">04</span>As a primary key: v4 vs v7</h2>
          <p>UUID v4 has no time order. Three UUIDs created at 10:00, 10:01 and 10:02 may sort as 10:01, 10:02, 10:00.</p>
          <div className="tbl">
            <table>
              <thead>
                <tr><th></th><th>v4</th><th>v7</th></tr>
              </thead>
              <tbody>
                <tr><td className="m">Sort order</td><td>Random relative to creation time</td><td>By creation time</td></tr>
                <tr><td className="m">Insert into the primary key</td><td>Lands at a random place in the index, page splits, fragmentation</td><td>Always appended at the end, index pages stay full</td></tr>
                <tr><td className="m">Cache and index</td><td>Scattered reads and writes, inefficient on big tables</td><td>More local, cache-friendly</td></tr>
                <tr><td className="m">Information leaked</td><td>None</td><td>The creation time (to the millisecond)</td></tr>
              </tbody>
            </table>
          </div>
          <p>In InnoDB (MySQL) the primary key is the clustered index: rows are stored physically in key order, so a random key slows inserts as the table grows. The primary key is also repeated in every secondary index, so a wide key makes all indexes larger. In MongoDB an ObjectId (12 bytes, starting with a seconds timestamp) is already roughly increasing.</p>
        </section>

        <section id="uu-keyset">
          <h2><span className="n">05</span>UUID and keyset pagination</h2>
          <p>Keyset pagination gets the next page by remembering the key of the last row of the previous page, instead of skipping N rows like <code>OFFSET</code>. It only needs a <b>unique</b> key with a <b>fixed order</b>, so it works correctly with any UUID version.</p>
          <Code lang="sql">{`-- offset: must scan and discard 490,000 rows
SELECT * FROM report ORDER BY id LIMIT 10000 OFFSET 490000;

-- keyset: jumps straight to lastId using the index
SELECT * FROM report WHERE id > :lastId ORDER BY id LIMIT 10000;

-- composite key: compare as a row value
SELECT * FROM report
WHERE (reconcile_id, trans_id) > (:lastReconcileId, :lastTransId)
ORDER BY reconcile_id, trans_id
LIMIT 10000;`}</Code>
          <ul className="plain">
            <li><b>v4 is still correct:</b> the sort order of UUID strings is a fixed order, so each row is visited exactly once. The result order just does not follow time.</li>
            <li><b>For results in time order</b> sort by a time column (or use v7), and the page key must include that column, for example <code>(created_at, id)</code>.</li>
            <li><b>The key must be unique.</b> If two rows share the key, <code>id &gt; lastId</code> skips the duplicate. That is why a composite key often ends with a unique column.</li>
            <li><b>Rows inserted while paging:</b> with v4 a new row can land before <code>lastId</code> and be missed. With v7 a new row always lands after. A closed reporting period does not change, so it does not matter there.</li>
            <li><b>You need an index</b> on exactly the <code>ORDER BY</code> and <code>WHERE</code> columns, in the same order.</li>
          </ul>
        </section>

        <section id="uu-storage">
          <h2><span className="n">06</span>Storage and generating in code</h2>
          <div className="tbl">
            <table>
              <thead>
                <tr><th>Storage</th><th>Size</th><th>Notes</th></tr>
              </thead>
              <tbody>
                <tr><td className="m">BINARY(16)</td><td>16 bytes</td><td>Smallest, needs conversion functions when reading</td></tr>
                <tr><td className="m">CHAR(36)</td><td>36 bytes</td><td>Readable, more than twice the size, makes indexes larger</td></tr>
                <tr><td className="m">uuid (PostgreSQL)</td><td>16 bytes</td><td>Built-in type, shown as text</td></tr>
              </tbody>
            </table>
          </div>
          <Code lang="ts">{`import { randomUUID } from "node:crypto";
import { v7 as uuidv7 } from "uuid";

randomUUID();   // v4, built into Node.js, always v4
uuidv7();       // v7, needs a "uuid" package version that supports v7`}</Code>
          <div className="note tip"><code>crypto.randomUUID()</code> in Node.js always returns <b>v4</b>. For v7 use a library (for example <code>uuid</code>) or a database function if one exists. MySQL <code>UUID()</code> returns v1; <code>UUID_TO_BIN(uuid, 1)</code> swaps the time bytes so it sorts better.</div>
        </section>
      </main>
    </div>
  );
}
