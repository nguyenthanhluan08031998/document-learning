import { Code } from "@/components/Code";
import { Flow } from "@/components/Flow";

export default function QueryOrderPage() {
  return (
    <div className="wrap">
      <nav className="toc" aria-label="Query execution order contents">
        <div className="label">Contents</div>
        <ol>
          <li><a href="#qo-order"><span>01</span>Execution order</a></li>
          <li><a href="#qo-walk"><span>02</span>Walking one query</a></li>
          <li><a href="#qo-rules"><span>03</span>Common consequences</a></li>
          <li><a href="#qo-real"><span>04</span>Logical vs actual order</a></li>
        </ol>
      </nav>
      <main>
        <header className="hero">
          <div className="eyebrow">database · sql</div>
          <h1>Query execution order</h1>
          <p className="lede">A SQL (Structured Query Language) statement is <b>written</b> with <code>SELECT</code> first but <b>evaluated</b> in a different order: <code>FROM</code> runs first and <code>SELECT</code> runs near the end. Knowing this explains errors like “column does not exist” and “aggregate functions are not allowed in WHERE”.</p>
        </header>

        <section id="qo-order">
          <h2><span className="n">01</span>Execution order</h2>
          <Flow id="qo1" label="Execution order of a SELECT statement" steps={[
            { title: "FROM / JOIN", sub: "fetch and join tables" },
            { title: "WHERE", sub: "filter rows" },
            { title: "GROUP BY", sub: "form groups" },
            { title: "HAVING", sub: "filter groups" },
            { title: "SELECT", sub: "compute columns, aliases", hl: true },
            { title: "DISTINCT", sub: "drop duplicates" },
            { title: "ORDER BY", sub: "sort" },
            { title: "LIMIT", sub: "cut rows" },
          ]} caption="Each step takes the previous step's result as input. The highlighted box is where aliases and expressions in SELECT are first computed." />
          <div className="tbl">
            <table>
              <thead>
                <tr><th>Step</th><th>Clause</th><th>What it does</th></tr>
              </thead>
              <tbody>
                <tr><td className="m">1</td><td><code>FROM</code>, <code>JOIN</code></td><td>Fetch tables and join them on the <code>ON</code> condition</td></tr>
                <tr><td className="m">2</td><td><code>WHERE</code></td><td>Keep rows that satisfy the condition. There are no groups yet, so <code>count()</code> and <code>sum()</code> cannot be used</td></tr>
                <tr><td className="m">3</td><td><code>GROUP BY</code></td><td>Gather the remaining rows into groups by key</td></tr>
                <tr><td className="m">4</td><td><code>HAVING</code></td><td>Filter whole groups; aggregate functions are allowed</td></tr>
                <tr><td className="m">5</td><td><code>SELECT</code></td><td>Compute the result columns, expressions, aliases and window functions (such as <code>rank() OVER</code>)</td></tr>
                <tr><td className="m">6</td><td><code>DISTINCT</code></td><td>Remove duplicate result rows</td></tr>
                <tr><td className="m">7</td><td><code>ORDER BY</code></td><td>Sort. It runs after <code>SELECT</code>, so aliases are usable</td></tr>
                <tr><td className="m">8</td><td><code>LIMIT</code>, <code>OFFSET</code></td><td>Skip and cut rows</td></tr>
              </tbody>
            </table>
          </div>
        </section>

        <section id="qo-walk">
          <h2><span className="n">02</span>Walking one query</h2>
          <p>Get the top 5 customers with at least 3 paid orders, most orders first:</p>
          <Code lang="sql">{`SELECT c.name, count(*) AS order_count    -- 5
FROM orders o JOIN customers c ON c.id = o.customer_id   -- 1
WHERE o.status = 'paid'                    -- 2
GROUP BY c.name                            -- 3
HAVING count(*) >= 3                       -- 4
ORDER BY order_count DESC                  -- 7
LIMIT 5;                                   -- 8`}</Code>
          <div className="tbl">
            <table>
              <thead>
                <tr><th>After step</th><th>What is left (made-up numbers)</th></tr>
              </thead>
              <tbody>
                <tr><td className="m">FROM / JOIN</td><td>1,000 rows, each an order with the customer name</td></tr>
                <tr><td className="m">WHERE</td><td>600 rows with <code>status = 'paid'</code></td></tr>
                <tr><td className="m">GROUP BY</td><td>120 groups, one per customer</td></tr>
                <tr><td className="m">HAVING</td><td>40 groups with 3 or more orders</td></tr>
                <tr><td className="m">SELECT</td><td>40 rows, two columns <code>name</code> and <code>order_count</code></td></tr>
                <tr><td className="m">ORDER BY</td><td>40 rows sorted by <code>order_count</code> descending</td></tr>
                <tr><td className="m">LIMIT</td><td>the first 5 rows</td></tr>
              </tbody>
            </table>
          </div>
        </section>

        <section id="qo-rules">
          <h2><span className="n">03</span>Common consequences</h2>
          <Code lang="sql">{`-- Error: WHERE runs before SELECT, so the alias "tax" is unknown
SELECT total * 0.1 AS tax FROM orders WHERE tax > 100000;
-- Fix: repeat the expression, or wrap it in a subquery
SELECT total * 0.1 AS tax FROM orders WHERE total * 0.1 > 100000;

-- Error: WHERE runs before GROUP BY, so there are no groups to count
SELECT customer_id FROM orders WHERE count(*) > 3 GROUP BY customer_id;
-- Fix: filter groups with HAVING
SELECT customer_id FROM orders GROUP BY customer_id HAVING count(*) > 3;

-- Fine: ORDER BY runs after SELECT, so the alias works
SELECT total * 0.1 AS tax FROM orders ORDER BY tax DESC;

-- Error: a window function is computed in the SELECT step, WHERE cannot see it
SELECT *, rank() OVER (ORDER BY total DESC) AS rnk FROM orders WHERE rnk = 1;
-- Fix: wrap it in a subquery and filter outside
SELECT * FROM (
  SELECT *, rank() OVER (ORDER BY total DESC) AS rnk FROM orders
) t WHERE rnk = 1;`}</Code>
          <ul className="plain">
            <li><b>Filtering early with <code>WHERE</code></b> is cheaper than filtering late with <code>HAVING</code>: fewer rows enter the grouping step. Keep conditions that need no aggregate in <code>WHERE</code>.</li>
            <li><b>LIMIT without ORDER BY</b> returns arbitrary rows that may differ between runs. For a “top N” you need <code>ORDER BY</code>.</li>
            <li><b>Aliases in GROUP BY and HAVING</b> depend on the database: PostgreSQL accepts an alias in <code>GROUP BY</code> but not in <code>HAVING</code>, MySQL accepts both. To run everywhere, repeat the expression.</li>
          </ul>
        </section>

        <section id="qo-real">
          <h2><span className="n">04</span>Logical vs actual order</h2>
          <p>The order above is the <b>logical</b> order: how the database defines the meaning of a statement. When it actually runs, the query planner may reorder steps as long as the result is identical. For example it pushes a <code>WHERE</code> condition down to the table to use an index, or filters before the <code>JOIN</code> to handle fewer rows.</p>
          <Code lang="sql">{`-- See the plan the database really chose
EXPLAIN ANALYZE
SELECT c.name, count(*) FROM orders o JOIN customers c ON c.id = o.customer_id
WHERE o.status = 'paid' GROUP BY c.name HAVING count(*) >= 3;`}</Code>
          <div className="note tip">Use the logical order to <b>reason about whether a statement is written correctly</b>, and use <code>EXPLAIN</code> to <b>find out whether it runs fast or slow</b>. They are separate questions.</div>
        </section>
      </main>
    </div>
  );
}
