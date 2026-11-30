import { Code } from "@/components/Code";
import { Flow } from "@/components/Flow";

export default function QueryOrderPage() {
  return (
    <div className="wrap">
      <nav className="toc" aria-label="Mục lục thứ tự chạy query">
        <div className="label">Mục lục</div>
        <ol>
          <li><a href="#qo-order"><span>01</span>Thứ tự chạy</a></li>
          <li><a href="#qo-walk"><span>02</span>Chạy thử một câu</a></li>
          <li><a href="#qo-rules"><span>03</span>Hệ quả hay gặp</a></li>
          <li><a href="#qo-real"><span>04</span>Thứ tự logic và thực tế</a></li>
        </ol>
      </nav>
      <main>
        <header className="hero">
          <div className="eyebrow">database · sql</div>
          <h1>Thứ tự chạy của query</h1>
          <p className="lede">Câu lệnh SQL (Structured Query Language, ngôn ngữ truy vấn có cấu trúc) được <b>viết</b> theo thứ tự <code>SELECT</code> trước, nhưng được <b>hiểu</b> theo thứ tự khác: <code>FROM</code> chạy đầu tiên, <code>SELECT</code> chạy gần cuối. Hiểu thứ tự này là hiểu vì sao có lỗi “không tìm thấy cột” hay “không dùng được hàm gộp trong WHERE”.</p>
        </header>

        <section id="qo-order">
          <h2><span className="n">01</span>Thứ tự chạy</h2>
          <Flow id="qo1" label="Thứ tự chạy của một câu SELECT" steps={[
            { title: "FROM / JOIN", sub: "lấy và ghép bảng" },
            { title: "WHERE", sub: "lọc từng dòng" },
            { title: "GROUP BY", sub: "gom thành nhóm" },
            { title: "HAVING", sub: "lọc nhóm" },
            { title: "SELECT", sub: "tính cột, alias", hl: true },
            { title: "DISTINCT", sub: "bỏ dòng trùng" },
            { title: "ORDER BY", sub: "sắp xếp" },
            { title: "LIMIT", sub: "cắt số dòng" },
          ]} caption="Mỗi bước nhận kết quả của bước trước làm đầu vào. Ô xanh là chỗ alias và biểu thức trong SELECT mới được tính ra." />
          <div className="tbl">
            <table>
              <thead>
                <tr><th>Bước</th><th>Mệnh đề</th><th>Việc làm</th></tr>
              </thead>
              <tbody>
                <tr><td className="m">1</td><td><code>FROM</code>, <code>JOIN</code></td><td>Lấy bảng, ghép các bảng theo điều kiện <code>ON</code></td></tr>
                <tr><td className="m">2</td><td><code>WHERE</code></td><td>Giữ lại những dòng thoả điều kiện. Chưa có nhóm, nên chưa dùng được <code>count()</code>, <code>sum()</code></td></tr>
                <tr><td className="m">3</td><td><code>GROUP BY</code></td><td>Gom các dòng còn lại thành nhóm theo khoá</td></tr>
                <tr><td className="m">4</td><td><code>HAVING</code></td><td>Lọc cả nhóm, dùng được hàm gộp</td></tr>
                <tr><td className="m">5</td><td><code>SELECT</code></td><td>Tính các cột kết quả, biểu thức, alias và cả window function (hàm cửa sổ như <code>rank() OVER</code>)</td></tr>
                <tr><td className="m">6</td><td><code>DISTINCT</code></td><td>Bỏ các dòng kết quả trùng nhau</td></tr>
                <tr><td className="m">7</td><td><code>ORDER BY</code></td><td>Sắp xếp. Chạy sau <code>SELECT</code> nên dùng được alias</td></tr>
                <tr><td className="m">8</td><td><code>LIMIT</code>, <code>OFFSET</code></td><td>Bỏ và cắt bớt số dòng</td></tr>
              </tbody>
            </table>
          </div>
        </section>

        <section id="qo-walk">
          <h2><span className="n">02</span>Chạy thử một câu</h2>
          <p>Lấy 5 khách có từ 3 đơn đã thanh toán trở lên, nhiều đơn nhất đứng trước:</p>
          <Code lang="sql">{`SELECT c.name, count(*) AS so_don          -- 5
FROM orders o JOIN customers c ON c.id = o.customer_id   -- 1
WHERE o.status = 'paid'                    -- 2
GROUP BY c.name                            -- 3
HAVING count(*) >= 3                       -- 4
ORDER BY so_don DESC                       -- 7
LIMIT 5;                                   -- 8`}</Code>
          <div className="tbl">
            <table>
              <thead>
                <tr><th>Sau bước</th><th>Còn lại (số liệu giả định)</th></tr>
              </thead>
              <tbody>
                <tr><td className="m">FROM / JOIN</td><td>1.000 dòng, mỗi dòng là một đơn kèm tên khách</td></tr>
                <tr><td className="m">WHERE</td><td>600 dòng có <code>status = 'paid'</code></td></tr>
                <tr><td className="m">GROUP BY</td><td>120 nhóm, mỗi nhóm là một khách</td></tr>
                <tr><td className="m">HAVING</td><td>40 nhóm có từ 3 đơn trở lên</td></tr>
                <tr><td className="m">SELECT</td><td>40 dòng, hai cột <code>name</code> và <code>so_don</code></td></tr>
                <tr><td className="m">ORDER BY</td><td>40 dòng đã sắp theo <code>so_don</code> giảm dần</td></tr>
                <tr><td className="m">LIMIT</td><td>5 dòng đầu</td></tr>
              </tbody>
            </table>
          </div>
        </section>

        <section id="qo-rules">
          <h2><span className="n">03</span>Hệ quả hay gặp</h2>
          <Code lang="sql">{`-- Lỗi: WHERE chạy trước SELECT nên chưa biết alias "thue"
SELECT total * 0.1 AS thue FROM orders WHERE thue > 100000;
-- Sửa: lặp lại biểu thức, hoặc bọc trong subquery
SELECT total * 0.1 AS thue FROM orders WHERE total * 0.1 > 100000;

-- Lỗi: WHERE chạy trước GROUP BY nên chưa có nhóm để đếm
SELECT customer_id FROM orders WHERE count(*) > 3 GROUP BY customer_id;
-- Sửa: lọc nhóm bằng HAVING
SELECT customer_id FROM orders GROUP BY customer_id HAVING count(*) > 3;

-- Đúng: ORDER BY chạy sau SELECT nên dùng được alias
SELECT total * 0.1 AS thue FROM orders ORDER BY thue DESC;

-- Lỗi: window function được tính ở bước SELECT, WHERE chưa thấy
SELECT *, rank() OVER (ORDER BY total DESC) AS rnk FROM orders WHERE rnk = 1;
-- Sửa: bọc trong subquery rồi lọc ở ngoài
SELECT * FROM (
  SELECT *, rank() OVER (ORDER BY total DESC) AS rnk FROM orders
) t WHERE rnk = 1;`}</Code>
          <ul className="plain">
            <li><b>Lọc sớm bằng <code>WHERE</code></b> rẻ hơn lọc muộn bằng <code>HAVING</code>: ít dòng phải đi vào bước gom nhóm. Điều kiện không cần hàm gộp thì để ở <code>WHERE</code>.</li>
            <li><b>LIMIT không có ORDER BY</b> cho ra những dòng bất kỳ, và có thể khác nhau giữa các lần chạy. Muốn “top N” thì phải có <code>ORDER BY</code>.</li>
            <li><b>Alias ở GROUP BY và HAVING</b> tuỳ database: PostgreSQL cho dùng alias ở <code>GROUP BY</code> nhưng không ở <code>HAVING</code>, MySQL cho dùng cả hai. Muốn chạy được ở mọi nơi thì lặp lại biểu thức.</li>
          </ul>
        </section>

        <section id="qo-real">
          <h2><span className="n">04</span>Thứ tự logic và thực tế</h2>
          <p>Thứ tự ở trên là thứ tự <b>logic</b>: cách database định nghĩa ý nghĩa của câu lệnh. Khi thật sự chạy, query planner (bộ lập kế hoạch) được phép đảo bước, miễn là kết quả giống hệt. Ví dụ nó đẩy điều kiện <code>WHERE</code> xuống sát bảng để dùng index, hoặc lọc trước khi <code>JOIN</code> cho ít dòng hơn.</p>
          <Code lang="sql">{`-- Xem kế hoạch thực tế mà database chọn
EXPLAIN ANALYZE
SELECT c.name, count(*) FROM orders o JOIN customers c ON c.id = o.customer_id
WHERE o.status = 'paid' GROUP BY c.name HAVING count(*) >= 3;`}</Code>
          <div className="note tip">Dùng thứ tự logic để <b>suy ra câu lệnh viết đúng hay sai</b>, dùng <code>EXPLAIN</code> để <b>biết nó chạy nhanh hay chậm</b>. Hai việc này tách biệt.</div>
        </section>
      </main>
    </div>
  );
}
