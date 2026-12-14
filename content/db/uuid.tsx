import { Code } from "@/components/Code";
import { Flow } from "@/components/Flow";

export default function UuidPage() {
  return (
    <div className="wrap">
      <nav className="toc" aria-label="Mục lục UUID">
        <div className="label">Mục lục</div>
        <ol>
          <li><a href="#uu-layout"><span>01</span>Cấu trúc 128 bit</a></li>
          <li><a href="#uu-versions"><span>02</span>Các phiên bản</a></li>
          <li><a href="#uu-evolution"><span>03</span>Vì sao có v6, v7</a></li>
          <li><a href="#uu-pk"><span>04</span>Làm khoá chính</a></li>
          <li><a href="#uu-keyset"><span>05</span>UUID và keyset pagination</a></li>
          <li><a href="#uu-storage"><span>06</span>Lưu trữ và sinh trong code</a></li>
        </ol>
      </nav>
      <main>
        <header className="hero">
          <div className="eyebrow">database · định danh</div>
          <h1>UUID: các phiên bản và cách chọn</h1>
          <p className="lede">UUID (Universally Unique Identifier, định danh duy nhất toàn cục) là một số <b>128 bit</b> để đặt ID mà không cần một nơi cấp phát tập trung. Mọi phiên bản đều dài 16 byte; phiên bản chỉ khác nhau ở <b>cách dùng các bit bên trong</b>. Chuẩn hiện hành là RFC 9562 (tháng 5/2024), thay RFC 4122 (2005).</p>
        </header>

        <section id="uu-layout">
          <h2><span className="n">01</span>Cấu trúc 128 bit</h2>
          <p>128 bit = <b>16 byte</b>. Trong đó <b>4 bit</b> ghi số phiên bản và <b>2 bit</b> ghi variant (cách bố trí chuẩn), còn lại <b>122 bit</b> là dữ liệu. Dạng chuỗi in ra có 32 chữ số hex và 4 dấu gạch, tổng <b>36 ký tự</b>.</p>
          <Code lang="text">{`xxxxxxxx-xxxx-Vxxx-Nxxx-xxxxxxxxxxxx
             ^    ^
             |    +-- 2 bit đầu của N là variant (RFC 9562: 10xx → 8, 9, a, b)
             +------- V là số phiên bản (4 = v4, 7 = v7, ...)`}</Code>
          <div className="note tip">Nhìn ký tự đầu của nhóm thứ ba là biết phiên bản. Ví dụ <code>f3a1c2d4-…-<b>4</b>9d2-…</code> là v4, còn <code>018f…-<b>7</b>…</code> là v7.</div>
        </section>

        <section id="uu-versions">
          <h2><span className="n">02</span>Các phiên bản</h2>
          <div className="tbl">
            <table>
              <thead>
                <tr><th>Version</th><th>Cách tạo</th><th>Bố cục 122 bit</th><th>Dùng khi</th></tr>
              </thead>
              <tbody>
                <tr><td className="m">v1</td><td>Timestamp + địa chỉ MAC</td><td>60 timestamp + 14 clock seq + 48 node</td><td>Hệ thống cũ. Lộ MAC, byte thời gian bị đảo nên không sắp xếp được</td></tr>
                <tr><td className="m">v3</td><td>Hash MD5 của namespace + tên</td><td>122 bit lấy từ hash</td><td>ID cố định từ một chuỗi (cũ)</td></tr>
                <tr><td className="m">v4</td><td>Ngẫu nhiên</td><td>122 bit ngẫu nhiên</td><td>ID chung, phổ biến nhất</td></tr>
                <tr><td className="m">v5</td><td>Hash SHA-1 của namespace + tên</td><td>122 bit lấy từ hash (cắt ngắn)</td><td>ID cố định từ một chuỗi</td></tr>
                <tr><td className="m">v6</td><td>Như v1 nhưng xếp lại byte</td><td>60 timestamp + 14 clock seq + 48 node</td><td>Nâng cấp từ v1</td></tr>
                <tr><td className="m">v7</td><td>Timestamp mili giây + ngẫu nhiên</td><td>48 timestamp + 74 ngẫu nhiên</td><td>ID mới cần sắp xếp theo thời gian</td></tr>
                <tr><td className="m">v8</td><td>Tuỳ nhà cung cấp</td><td>tự định nghĩa</td><td>Định dạng riêng</td></tr>
              </tbody>
            </table>
          </div>
          <p>v2 (DCE Security) gần như không ai dùng. Kiểm tra lại v7: 48 + 12 + 62 = 122 bit, trong đó 12 + 62 = 74 bit ngẫu nhiên (hai đoạn nằm hai bên trường version và variant).</p>
        </section>

        <section id="uu-evolution">
          <h2><span className="n">03</span>Vì sao có v6, v7</h2>
          <Flow id="uu1" label="Mạch phát triển của UUID" steps={[
            { title: "v1", sub: "có giờ, lộ MAC" },
            { title: "v3 / v5", sub: "hash theo tên" },
            { title: "v4", sub: "ngẫu nhiên", hl: true },
            { title: "v6", sub: "v1 sắp xếp được" },
            { title: "v7", sub: "ms + ngẫu nhiên", hl: true },
          ]} caption="Không phải một đường thẳng: v3/v5 giải bài toán ID cố định theo tên, v4 giải bài toán ID đơn giản không lộ thông tin, v6/v7 quay lại ý tưởng có thời gian nhưng sửa lỗi của v1." />
          <ul className="plain">
            <li><b>v1</b> có timestamp nhưng phần thấp của thời gian đứng đầu, nên sắp xếp theo chuỗi không ra thứ tự thời gian. Nó còn nhúng MAC address nên lộ thông tin máy.</li>
            <li><b>v4</b> trở thành mặc định vì đơn giản: chỉ cần số ngẫu nhiên, không lộ gì, không cần phối hợp giữa các máy. Cái giá là ID không có thứ tự.</li>
            <li><b>v6</b> giữ nguyên dữ liệu của v1 nhưng đảo byte cho sắp xếp được. Chủ yếu để chuyển đổi hệ thống đang dùng v1.</li>
            <li><b>v7</b> đặt timestamp Unix mili giây ở 48 bit đầu, phần còn lại ngẫu nhiên. Sắp xếp theo ID là sắp xếp theo thời gian tạo, không lộ MAC. Đây là lựa chọn khuyến nghị cho hệ thống mới.</li>
          </ul>
        </section>

        <section id="uu-pk">
          <h2><span className="n">04</span>Làm khoá chính: v4 so với v7</h2>
          <p>UUID v4 không có thứ tự theo thời gian. Ba UUID tạo lần lượt lúc 10:00, 10:01, 10:02 có thể sắp xếp thành thứ tự 10:01, 10:02, 10:00.</p>
          <div className="tbl">
            <table>
              <thead>
                <tr><th></th><th>v4</th><th>v7</th></tr>
              </thead>
              <tbody>
                <tr><td className="m">Thứ tự sắp xếp</td><td>Ngẫu nhiên so với thời gian tạo</td><td>Theo thời gian tạo</td></tr>
                <tr><td className="m">Insert vào khoá chính</td><td>Rơi vào chỗ ngẫu nhiên trong index, tách trang (page split), phân mảnh</td><td>Luôn thêm vào cuối, trang index đầy đặn</td></tr>
                <tr><td className="m">Cache và index</td><td>Đọc ghi rải rác, kém hiệu quả khi bảng lớn</td><td>Cục bộ hơn, thân thiện cache hơn</td></tr>
                <tr><td className="m">Lộ thông tin</td><td>Không</td><td>Lộ thời điểm tạo (đến mili giây)</td></tr>
              </tbody>
            </table>
          </div>
          <p>Với InnoDB (MySQL), khoá chính là clustered index: dòng được lưu vật lý theo thứ tự khoá, nên khoá ngẫu nhiên làm insert chậm dần khi bảng lớn. Khoá chính cũng được lặp lại trong mọi secondary index, nên khoá to làm các index to theo. Với MongoDB, ObjectId (12 byte, bắt đầu bằng timestamp giây) đã có sẵn tính tăng dần.</p>
        </section>

        <section id="uu-keyset">
          <h2><span className="n">05</span>UUID và keyset pagination</h2>
          <p>Keyset pagination lấy trang kế tiếp bằng cách nhớ khoá của dòng cuối trang trước, thay vì bỏ qua N dòng như <code>OFFSET</code>. Nó chỉ cần khoá <b>duy nhất</b> và có <b>thứ tự cố định</b>, nên chạy đúng với mọi phiên bản UUID.</p>
          <Code lang="sql">{`-- offset: phải quét và bỏ 490.000 dòng
SELECT * FROM report ORDER BY id LIMIT 10000 OFFSET 490000;

-- keyset: nhảy thẳng tới vị trí lastId bằng index
SELECT * FROM report WHERE id > :lastId ORDER BY id LIMIT 10000;

-- khoá ghép: so sánh theo bộ (row value)
SELECT * FROM report
WHERE (reconcile_id, trans_id) > (:lastReconcileId, :lastTransId)
ORDER BY reconcile_id, trans_id
LIMIT 10000;`}</Code>
          <ul className="plain">
            <li><b>v4 vẫn đúng:</b> thứ tự sắp xếp của chuỗi UUID là một thứ tự cố định, mỗi dòng được duyệt đúng một lần. Chỉ là thứ tự kết quả không theo thời gian.</li>
            <li><b>Muốn kết quả theo thời gian</b> thì phải sắp xếp theo cột thời gian (hoặc dùng v7), và khoá phân trang phải gồm cột đó, ví dụ <code>(created_at, id)</code>.</li>
            <li><b>Khoá phải duy nhất.</b> Nếu hai dòng trùng khoá thì <code>id &gt; lastId</code> bỏ sót dòng trùng. Đó là lý do hay dùng khoá ghép có cột duy nhất ở cuối.</li>
            <li><b>Dòng mới chèn khi đang duyệt:</b> với v4, dòng mới có thể rơi vào phía trước <code>lastId</code> nên bị bỏ qua. Với v7, dòng mới luôn nằm sau. Kỳ báo cáo đã chốt thì dữ liệu không đổi, nên không ảnh hưởng.</li>
            <li><b>Cần index</b> trên đúng các cột của <code>ORDER BY</code> và <code>WHERE</code>, theo cùng thứ tự.</li>
          </ul>
        </section>

        <section id="uu-storage">
          <h2><span className="n">06</span>Lưu trữ và sinh trong code</h2>
          <div className="tbl">
            <table>
              <thead>
                <tr><th>Cách lưu</th><th>Kích thước</th><th>Ghi chú</th></tr>
              </thead>
              <tbody>
                <tr><td className="m">BINARY(16)</td><td>16 byte</td><td>Gọn nhất, cần hàm chuyển đổi khi đọc</td></tr>
                <tr><td className="m">CHAR(36)</td><td>36 byte</td><td>Dễ đọc, gấp hơn hai lần, làm index to hơn</td></tr>
                <tr><td className="m">uuid (PostgreSQL)</td><td>16 byte</td><td>Kiểu dữ liệu có sẵn, hiển thị dạng chuỗi</td></tr>
              </tbody>
            </table>
          </div>
          <Code lang="ts">{`import { randomUUID } from "node:crypto";
import { v7 as uuidv7 } from "uuid";

randomUUID();   // v4, hàm có sẵn của Node.js, luôn là v4
uuidv7();       // v7, cần thư viện "uuid" bản hỗ trợ v7`}</Code>
          <div className="note tip"><code>crypto.randomUUID()</code> của Node.js luôn trả về <b>v4</b>. Muốn v7 phải dùng thư viện (ví dụ <code>uuid</code>) hoặc hàm của database nếu có. MySQL <code>UUID()</code> trả về v1; <code>UUID_TO_BIN(uuid, 1)</code> đảo byte thời gian để sắp xếp tốt hơn.</div>
        </section>
      </main>
    </div>
  );
}
