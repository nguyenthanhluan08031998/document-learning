import type { InterviewData } from "@/components/InterviewList";
import type { Locale } from "@/lib/notebook";

const PRIMER = "https://github.com/donnemartin/system-design-primer";
const STRIPE_RL = "https://stripe.com/blog/rate-limiters";
const STRIPE_IDEM = "https://docs.stripe.com/api/idempotent_requests";
const AWS_CACHE = "https://aws.amazon.com/caching/best-practices/";
const SHARDING = "https://www.mongodb.com/docs/manual/core/sharding-choose-a-shard-key/";
const CAP = "https://en.wikipedia.org/wiki/CAP_theorem";
const SAGA = "https://microservices.io/patterns/data/saga.html";
const OUTBOX = "https://microservices.io/patterns/data/transactional-outbox.html";
const VLLM = "https://docs.vllm.ai/en/latest/";
const KAFKA_STREAMS = "https://kafka.apache.org/documentation/#streams";

export default function build(l: Locale): InterviewData {
  const t = (vi: string, en: string) => (l === "vi" ? vi : en);
  const rec = t("Đề xuất", "Recommended");
  const alt = t("Cách khác", "Alternatives");
  return {
    eyebrow: t("phỏng vấn · system design", "interview · system design"),
    title: t("Phỏng vấn System design", "System design interview"),
    lede: t(
      "Mỗi câu có một cách làm được đề xuất kèm lý do, và vài cách khác để so sánh. Trong phỏng vấn, hãy làm rõ yêu cầu và con số (số user, đọc/ghi) trước khi chọn.",
      "Each question has one recommended approach with the reason, plus a few alternatives to compare. In the interview, clarify requirements and numbers (users, read/write ratio) before choosing.",
    ),
    sections: [
      {
        id: "sd-design",
        title: t("Đề bài thiết kế", "Design prompts"),
        items: [
          {
            q: t("Thiết kế URL shortener (TinyURL)", "Design a URL shortener (TinyURL)"),
            a: [
              t(
                `${rec}: sinh mã 7 ký tự base62 từ một ID tăng dần (bộ đếm do database hoặc Redis cấp theo từng dải cho mỗi server), lưu cặp mã → URL gốc trong một bảng key-value, đặt cache phía trước vì đọc nhiều hơn ghi chừng 100 lần. Redirect dùng 302 nếu cần đếm click, 301 nếu muốn trình duyệt cache.`,
                `${rec}: generate a 7-character base62 code from an increasing ID (a counter in the database or Redis, handed out in ranges per server), store code → original URL in a key-value table, and put a cache in front since reads outnumber writes about 100 to 1. Redirect with 302 if you count clicks, 301 if the browser may cache it.`,
              ),
            ],
            points: [
              { title: t("Băm URL (MD5 rồi cắt 7 ký tự)", "Hash the URL (MD5, keep 7 chars)"), body: t("không cần bộ đếm nhưng phải xử lý va chạm bằng cách kiểm tra rồi thử lại", "no counter needed, but collisions must be handled by checking and retrying") },
              { title: t("Mã sinh sẵn (Key Generation Service)", "Pre-generated keys (Key Generation Service)"), body: t("một service tạo trước các mã không trùng, server chỉ việc lấy; thêm một thành phần phải vận hành", "a service creates unique codes in advance and servers just take one; one more component to run") },
            ],
            href: PRIMER, label: "System Design Primer",
          },
          {
            q: t("Thiết kế rate limiter", "Design a rate limiter"),
            a: [
              t(
                `${rec}: token bucket, bộ đếm lưu trong Redis và cập nhật bằng script Lua để thao tác nguyên tử. Cho phép bùng nổ ngắn mà vẫn giữ tốc độ trung bình, tốn ít bộ nhớ (hai số cho mỗi key). Đặt ở API Gateway, khóa theo user hoặc API key. Vượt giới hạn thì trả 429 kèm header Retry-After.`,
                `${rec}: token bucket with the counters in Redis, updated by a Lua script so the step is atomic. It allows short bursts while keeping the average rate, and costs little memory (two numbers per key). Place it at the API Gateway, keyed by user or API key. Over the limit, answer 429 with a Retry-After header.`,
              ),
            ],
            table: {
              head: [t("Thuật toán", "Algorithm"), t("Ưu", "Pros"), t("Nhược", "Cons")],
              rows: [
                ["Fixed window", t("Đơn giản nhất", "Simplest"), t("Gấp đôi giới hạn ở ranh giới hai cửa sổ", "Up to double the limit at a window boundary")],
                ["Sliding window log", t("Chính xác", "Accurate"), t("Tốn bộ nhớ vì lưu từng request", "Memory heavy, stores every request")],
                ["Sliding window counter", t("Gần chính xác, nhẹ", "Near accurate, light"), t("Chỉ là ước lượng", "Only an estimate")],
                ["Leaky bucket", t("Đầu ra đều", "Smooth output"), t("Không cho bùng nổ", "No bursts")],
              ],
            },
            note: t("Nhiều instance dùng chung một Redis thì chính Redis là điểm cần tính: nếu Redis chết, thường chọn cho request đi qua (fail open) để không sập cả hệ thống.", "With many instances sharing one Redis, Redis itself needs a plan: if it goes down, usually fail open so the whole system does not stop."),
            href: STRIPE_RL, label: "Stripe: rate limiters",
          },
          {
            q: t("Thiết kế hệ thống notification (email, SMS, push)", "Design a notification system (email, SMS, push)"),
            a: [
              t(
                `${rec}: service nhận yêu cầu → ghi vào message queue (Kafka hoặc SQS), mỗi kênh có một nhóm worker riêng, gọi nhà cung cấp bên ngoài. Retry với backoff, quá số lần thì đưa vào dead-letter queue. Mỗi thông báo có ID để loại gửi trùng. Tôn trọng tùy chọn nhận tin và giới hạn tần suất của từng user.`,
                `${rec}: the service accepts the request → writes it to a message queue (Kafka or SQS), each channel has its own worker pool that calls the external provider. Retry with backoff, and after too many attempts move it to a dead-letter queue. Each notification carries an ID so duplicates are dropped. Honour user preferences and per-user frequency limits.`,
              ),
            ],
            points: [
              { title: t("Gọi thẳng nhà cung cấp", "Call the provider directly"), body: t("đơn giản, nhưng nhà cung cấp chậm hay lỗi sẽ kéo theo service gốc", "simple, but a slow or failing provider drags the origin service down") },
              { title: t("Một queue chung cho mọi kênh", "One shared queue for all channels"), body: t("ít thành phần hơn, nhưng SMS chậm có thể chặn email", "fewer parts, but slow SMS can block email") },
            ],
            note: t("Đảm bảo thường là at-least-once, nên phải chống gửi trùng ở phía nhận (idempotent).", "Delivery is normally at-least-once, so guard against duplicates on the consuming side (idempotent)."),
            href: PRIMER, label: "System Design Primer",
          },
          {
            q: t("Thiết kế news feed (kiểu Instagram)", "Design a news feed (Instagram style)"),
            a: [
              t(
                `${rec}: lai (hybrid). User thường dùng fan-out on write: khi đăng bài, đẩy ID bài vào feed đã dựng sẵn của từng follower (lưu trong Redis), đọc rất nhanh. User có hàng triệu follower dùng fan-out on read: không đẩy trước, lúc người xem mở feed thì kéo bài mới của họ rồi trộn vào.`,
                `${rec}: hybrid. Normal users use fan-out on write: when they post, push the post ID into each follower's prebuilt feed (kept in Redis), so reads are very fast. Users with millions of followers use fan-out on read: no push, and when a viewer opens the feed their recent posts are pulled and merged in.`,
              ),
            ],
            table: {
              head: [t("Cách", "Approach"), t("Đọc", "Read"), t("Ghi", "Write"), t("Vấn đề", "Problem")],
              rows: [
                ["Fan-out on write", t("Rất nhanh", "Very fast"), t("Nặng", "Heavy"), t("Người nổi tiếng gây bão ghi", "Celebrities cause a write storm")],
                ["Fan-out on read", t("Chậm hơn", "Slower"), t("Nhẹ", "Light"), t("Mở feed phải gộp nhiều nguồn", "Opening the feed merges many sources")],
              ],
            },
            href: PRIMER, label: "System Design Primer",
          },
          {
            q: t("Thiết kế web crawler", "Design a web crawler"),
            a: [
              t(
                `${rec}: hàng đợi URL (URL frontier) chia theo domain để mỗi domain có tốc độ gọi riêng (lịch sự, đọc robots.txt), nhiều worker lấy URL, tải trang, trích link rồi đẩy lại frontier. Dùng Bloom filter hoặc set băm nội dung để bỏ URL và trang đã gặp. Lưu trang thô vào object storage, phần phân tích để bước sau.`,
                `${rec}: a URL frontier split by domain so each domain gets its own polite request rate (reading robots.txt); many workers take a URL, fetch the page, extract links and push them back to the frontier. A Bloom filter or a set of content hashes skips URLs and pages already seen. Store raw pages in object storage and leave parsing to a later stage.`,
              ),
            ],
            points: [
              { title: t("BFS đơn giản", "Plain BFS"), body: t("một hàng đợi duy nhất, dễ làm nhưng không kiểm soát được tải lên từng site", "a single queue; easy, but no control over load on each site") },
              { title: t("Ưu tiên theo độ quan trọng", "Priority by importance"), body: t("trang hay đổi hoặc quan trọng được crawl lại thường hơn, thêm độ phức tạp cho frontier", "pages that change often or matter more get re-crawled sooner, at the cost of a more complex frontier") },
            ],
            href: PRIMER, label: "System Design Primer",
          },
          {
            q: t("Thiết kế hệ thống thanh toán", "Design a payment system"),
            a: [
              t(
                `${rec}: mọi yêu cầu ghi mang một idempotency key do client sinh; server lưu key cùng kết quả, gặp key đã có thì trả lại kết quả cũ thay vì trừ tiền lần hai. Ghi sổ kép (ledger chỉ thêm, không sửa), trạng thái giao dịch là máy trạng thái rõ ràng. Gọi cổng thanh toán bên ngoài qua timeout + retry, kết hợp đối soát định kỳ để bắt các giao dịch lệch.`,
                `${rec}: every write request carries a client-generated idempotency key; the server stores the key with the result and, on seeing it again, returns the earlier result instead of charging twice. Use a double-entry ledger (append-only, never edited) and model the transaction as an explicit state machine. Call the external gateway with timeouts and retries, and run periodic reconciliation to catch mismatches.`,
              ),
            ],
            points: [
              { title: t("Transaction phân tán 2PC", "Distributed 2PC"), body: t("nhất quán chặt nhưng chậm và khó chịu lỗi, ít dùng giữa các service", "strongly consistent but slow and fragile under failure, rarely used across services") },
              { title: "Saga + Outbox", body: t("mỗi bước có bước bù (hoàn tiền), phát sự kiện nhờ outbox; phổ biến hơn cho microservice", "each step has a compensating step (refund) and events are published through an outbox; the usual choice for microservices") },
            ],
            href: STRIPE_IDEM, label: "Stripe: idempotent requests",
          },
          {
            q: t("Thiết kế hệ thống phát hiện gian lận thời gian thực", "Design a real-time fraud detection system"),
            a: [
              t(
                `${rec}: hai tầng. Tầng đồng bộ chạy luật nhanh và mô hình nhẹ trong vài chục mili giây để duyệt hoặc chặn ngay lúc thanh toán. Tầng bất đồng bộ đọc luồng sự kiện (Kafka + stream processing) để tính đặc trưng theo cửa sổ thời gian (số giao dịch 10 phút gần nhất, thiết bị mới), chấm điểm sâu hơn và đẩy các ca nghi ngờ sang hàng đợi xem xét thủ công.`,
                `${rec}: two layers. A synchronous layer runs fast rules and a light model in tens of milliseconds to approve or block at payment time. An asynchronous layer reads the event stream (Kafka + stream processing) to compute windowed features (transactions in the last 10 minutes, new device), scores more deeply and sends suspicious cases to a manual review queue.`,
              ),
            ],
            points: [
              { title: t("Chỉ luật cố định", "Fixed rules only"), body: t("dễ giải thích và kiểm toán, nhưng kẻ gian học luật rất nhanh", "easy to explain and audit, but fraudsters learn rules quickly") },
              { title: t("Chỉ xử lý theo lô ban đêm", "Nightly batch only"), body: t("rẻ, nhưng phát hiện sau khi tiền đã đi", "cheap, but detects after the money has gone") },
            ],
            note: t("Đặt ngưỡng là đánh đổi giữa chặn nhầm khách thật (false positive) và bỏ lọt gian lận; nêu rõ điều này khi trả lời.", "Setting the threshold trades blocking real customers (false positives) against missing fraud; say so in your answer."),
            href: KAFKA_STREAMS, label: "Kafka Streams",
          },
          {
            q: t("Thiết kế hạ tầng phục vụ LLM", "Design LLM serving infrastructure"),
            a: [
              t(
                `${rec}: API Gateway (xác thực, rate limit theo token) → hàng đợi → nhóm GPU server chạy engine có continuous batching (như vLLM), trả kết quả theo streaming. Cache theo prompt giống nhau (hoặc prefix cache), định tuyến câu dễ sang model nhỏ rẻ hơn. Theo dõi chi phí theo token cho từng khách.`,
                `${rec}: API Gateway (auth, rate limit by tokens) → queue → a pool of GPU servers running an engine with continuous batching (such as vLLM), streaming results back. Cache identical prompts (or use a prefix cache) and route easy requests to a smaller, cheaper model. Track cost per token for each customer.`,
              ),
            ],
            points: [
              { title: t("Gọi API của nhà cung cấp", "Call a provider's API"), body: t("không phải vận hành GPU, nhưng trả theo token và phụ thuộc bên ngoài", "no GPUs to run, but you pay per token and depend on the vendor") },
              { title: t("Tự host model mở", "Self-host an open model"), body: t("kiểm soát dữ liệu và chi phí ở quy mô lớn, đổi lại phải vận hành và tối ưu GPU", "control over data and cost at scale, in return for operating and tuning GPUs") },
            ],
            href: VLLM, label: "vLLM docs",
          },
        ],
      },
      {
        id: "sd-concepts",
        title: t("Khái niệm nền", "Core concepts"),
        items: [
          {
            q: t("SQL và NoSQL: khi nào chọn cái nào?", "SQL vs NoSQL: when to pick which?"),
            a: [
              t(
                `${rec}: mặc định chọn SQL (PostgreSQL) cho dữ liệu có quan hệ và cần transaction như đơn hàng, thanh toán. Chuyển sang NoSQL khi có nhu cầu cụ thể: ghi cực lớn và truy vấn theo khóa (key-value, wide-column), tài liệu linh hoạt (document), hoặc đồ thị.`,
                `${rec}: default to SQL (PostgreSQL) for relational data that needs transactions, like orders and payments. Move to NoSQL only for a concrete need: very high write volume with key-based access (key-value, wide-column), flexible documents, or graphs.`,
              ),
            ],
            table: {
              head: [t("Tiêu chí", "Criteria"), "SQL", "NoSQL"],
              rows: [
                [t("Quan hệ, join", "Relations, joins"), t("Mạnh", "Strong"), t("Yếu hoặc không có", "Weak or none")],
                [t("Transaction", "Transactions"), "ACID", t("Tùy loại, thường hẹp hơn", "Depends, usually narrower")],
                [t("Scale ngang", "Horizontal scale"), t("Khó hơn", "Harder"), t("Thiết kế sẵn cho việc này", "Built for it")],
              ],
            },
            href: PRIMER, label: "System Design Primer",
          },
          {
            q: t("Caching: cache ở đâu, chiến lược nào, invalidation ra sao?", "Caching: where, which strategy, how to invalidate?"),
            a: [
              t(
                `${rec}: cache-aside (ứng dụng đọc cache trước, miss thì đọc database rồi ghi vào cache) kèm TTL. Đơn giản và chịu được khi cache chết. Khi dữ liệu đổi thì xóa key (không cập nhật) để tránh ghi đè sai thứ tự.`,
                `${rec}: cache-aside (the app reads the cache first, on a miss reads the database and fills the cache) with a TTL. Simple, and survives the cache dying. When data changes, delete the key (do not update it) to avoid out-of-order overwrites.`,
              ),
            ],
            points: [
              { title: "Write-through", body: t("ghi cache và database cùng lúc, cache luôn mới nhưng ghi chậm hơn", "write cache and database together; the cache is always fresh but writes are slower") },
              { title: "Write-back", body: t("ghi cache trước, đẩy xuống database sau; nhanh nhưng mất dữ liệu nếu cache chết trước khi đẩy", "write the cache first and flush to the database later; fast, but data is lost if the cache dies before flushing") },
              { title: t("Vấn đề cần nhắc", "Problems to mention"), body: t("cache stampede (nhiều request cùng miss một key nóng), chống bằng khóa theo key hoặc TTL ngẫu nhiên", "cache stampede (many requests miss the same hot key), mitigated with a per-key lock or randomised TTL") },
            ],
            href: AWS_CACHE, label: "AWS: caching best practices",
          },
          {
            q: t("Scale ngang và scale dọc khác nhau thế nào?", "How do horizontal and vertical scaling differ?"),
            a: [
              t(
                `${rec}: bắt đầu bằng scale dọc vì rẻ và đơn giản, lên scale ngang khi chạm trần phần cứng hoặc cần chịu lỗi. Scale ngang đòi hỏi service không giữ trạng thái (stateless) để load balancer chia request tùy ý.`,
                `${rec}: start with vertical scaling because it is cheap and simple, and go horizontal when you hit the hardware ceiling or need fault tolerance. Horizontal scaling needs stateless services so the load balancer can route any request anywhere.`,
              ),
            ],
            table: {
              head: [t("Tiêu chí", "Criteria"), t("Dọc (nâng cấu hình)", "Vertical (bigger machine)"), t("Ngang (thêm máy)", "Horizontal (more machines)")],
              rows: [
                [t("Độ phức tạp", "Complexity"), t("Thấp", "Low"), t("Cao hơn", "Higher")],
                [t("Trần", "Ceiling"), t("Có giới hạn phần cứng", "Hardware limit"), t("Gần như không", "Practically none")],
                [t("Chịu lỗi", "Fault tolerance"), t("Một máy là một điểm chết", "One machine is a single point of failure"), t("Tốt, mất một máy vẫn chạy", "Good, survives losing a machine")],
              ],
            },
            href: PRIMER, label: "System Design Primer",
          },
          {
            q: t("Sharding: chọn shard key thế nào, xử lý hot shard ra sao?", "Sharding: how to pick a shard key and handle hot shards?"),
            a: [
              t(
                `${rec}: chọn khóa có nhiều giá trị khác nhau, phân bố đều và có mặt trong hầu hết truy vấn (ví dụ user_id), băm khóa để chia đều. Tránh khóa tăng dần như timestamp vì mọi ghi dồn vào một shard.`,
                `${rec}: choose a key with many distinct, evenly spread values that appears in most queries (for example user_id), and hash it to spread load. Avoid ever-increasing keys like a timestamp, since every write lands on one shard.`,
              ),
            ],
            points: [
              { title: t("Chia theo khoảng (range)", "Range-based"), body: t("truy vấn theo dải nhanh, nhưng dễ lệch tải", "fast range queries, but load skews easily") },
              { title: "Consistent hashing", body: t("thêm bớt shard chỉ phải di chuyển một phần nhỏ dữ liệu", "adding or removing a shard moves only a small share of data") },
              { title: t("Hot shard", "Hot shards"), body: t("tách riêng khóa nóng, thêm hậu tố ngẫu nhiên vào khóa, hoặc cache phía trước", "isolate the hot key, add a random suffix to the key, or cache in front") },
            ],
            href: SHARDING, label: "MongoDB: choose a shard key",
          },
          {
            q: t("CAP theorem: giải thích bằng ví dụ, hệ thống thanh toán nên chọn gì?", "CAP theorem: explain with an example. What should a payment system choose?"),
            a: [
              t(
                `Khi mạng bị chia cắt (Partition), hệ thống phải chọn giữa Consistency (mọi nơi thấy cùng một dữ liệu) và Availability (vẫn trả lời). Ví dụ số dư tài khoản: nếu hai trung tâm dữ liệu mất liên lạc, hoặc từ chối giao dịch ở một bên (chọn C), hoặc cho phép cả hai bên rút tiền rồi lệch số dư (chọn A).`,
                `When the network splits (Partition), a system must choose between Consistency (everyone sees the same data) and Availability (still answering). Take an account balance: if two data centres lose contact, either reject transactions on one side (choose C) or let both sides withdraw and end up with diverging balances (choose A).`,
              ),
              t(
                `${rec}: thanh toán và sổ cái chọn CP, chấp nhận từ chối tạm thời hơn là sai tiền. Các phần chịu được lệch như lượt xem, gợi ý, feed thì chọn AP. Bổ sung PACELC: khi không có partition vẫn phải đánh đổi giữa độ trễ và nhất quán.`,
                `${rec}: payments and the ledger choose CP, accepting a temporary refusal over wrong money. Parts that tolerate drift, such as view counts, recommendations and feeds, choose AP. Add PACELC: even without a partition you still trade latency against consistency.`,
              ),
            ],
            href: CAP, label: "CAP theorem",
          },
          {
            q: t("Eventual consistency và strong consistency khác nhau thế nào với người dùng?", "How do eventual and strong consistency differ for the user?"),
            a: [
              t(
                `Strong: ghi xong thì mọi lần đọc sau đều thấy giá trị mới, đổi lại chậm hơn vì phải chờ nhiều bản sao xác nhận. Eventual: ghi xong có thể đọc ra giá trị cũ trong một lúc, rồi các bản sao hội tụ; nhanh và sẵn sàng cao hơn.`,
                `Strong: after a write, every later read sees the new value, at the cost of waiting for several replicas to confirm. Eventual: right after a write a read may return the old value for a while, then replicas converge; faster and more available.`,
              ),
              t(
                `${rec}: dùng strong cho tiền, tồn kho, quyền truy cập; eventual cho đếm like, feed, gợi ý. Khi cần trải nghiệm tốt hơn với eventual, dùng "đọc lại thứ mình vừa ghi" (read-your-writes): sau khi user ghi, đọc từ nơi đã ghi trong vài giây.`,
                `${rec}: strong for money, stock and access rights; eventual for like counts, feeds and recommendations. To keep eventual consistency pleasant, use read-your-writes: after a user writes, read from the place they wrote to for a few seconds.`,
              ),
            ],
            href: PRIMER, label: "System Design Primer",
          },
        ],
      },
      {
        id: "sd-patterns",
        title: t("Pattern hay bị hỏi kèm", "Patterns often asked alongside"),
        items: [
          {
            q: t("Orchestration và Choreography khác nhau thế nào? Khi nào dùng Saga?", "How do orchestration and choreography differ? When to use a Saga?"),
            a: [
              t(
                `Orchestration (tập trung): một orchestrator biết cả quy trình và ra lệnh từng bước, dễ theo dõi và debug nhưng là điểm nghẽn. Choreography (phân tán): mỗi service nghe sự kiện rồi tự làm bước của mình, lỏng lẻo nhưng khó nhìn thấy cả luồng.`,
                `Orchestration (centralised): one orchestrator knows the whole flow and commands each step; easy to follow and debug but a bottleneck. Choreography (distributed): each service listens to events and does its own step; loosely coupled but the whole flow is hard to see.`,
              ),
              t(
                `${rec}: quy trình dài, nhiều nhánh lỗi thì chọn orchestration; quy trình ngắn, ít service thì choreography. Saga dùng khi một nghiệp vụ trải qua nhiều service mỗi service có database riêng: mỗi bước có bước bù để hoàn tác khi bước sau lỗi.`,
                `${rec}: long flows with many failure branches suit orchestration; short flows with few services suit choreography. Use a Saga when one business operation spans several services that each own a database: every step has a compensating step to undo it if a later step fails.`,
              ),
            ],
            href: SAGA, label: "microservices.io: Saga",
          },
          {
            q: t("Outbox pattern giải quyết vấn đề gì?", "What problem does the Outbox pattern solve?"),
            a: [
              t(
                `Vấn đề: ghi database xong rồi mới gửi sự kiện lên Kafka, nếu service chết giữa hai bước thì mất sự kiện hoặc ngược lại. Outbox: ghi dữ liệu và sự kiện vào cùng một transaction của database (bảng outbox), rồi một tiến trình riêng đọc bảng đó và đẩy lên Kafka.`,
                `The problem: writing the database and then publishing to Kafka means a crash between the two loses the event, or the reverse. Outbox: write the data and the event in one database transaction (an outbox table), then a separate process reads that table and publishes to Kafka.`,
              ),
              t(
                `${rec}: tiến trình đọc dùng CDC (như Debezium) thay vì polling để giảm độ trễ. Phía nhận phải idempotent vì sự kiện có thể được gửi lặp.`,
                `${rec}: have the reader use CDC (such as Debezium) instead of polling to cut latency. The consumer must be idempotent since events may be delivered more than once.`,
              ),
            ],
            href: OUTBOX, label: "microservices.io: Transactional Outbox",
          },
          {
            q: t("Load balancer L4 và L7 khác nhau ra sao? API Gateway khác reverse proxy chỗ nào?", "How do L4 and L7 load balancers differ? How is an API Gateway different from a reverse proxy?"),
            a: [
              t(
                `L4 chia kết nối TCP theo IP và port, rất nhanh nhưng không hiểu nội dung. L7 đọc được HTTP (đường dẫn, header) nên định tuyến theo URL, kết thúc TLS, nhưng tốn tài nguyên hơn. Reverse proxy chuyển request vào các server phía sau; API Gateway là reverse proxy có thêm việc của API: xác thực, rate limit, định tuyến theo service, gộp response.`,
                `L4 spreads TCP connections by IP and port; very fast but blind to content. L7 reads HTTP (path, headers) so it can route by URL and terminate TLS, at higher cost. A reverse proxy forwards requests to the servers behind it; an API Gateway is a reverse proxy with API-level jobs added: authentication, rate limiting, routing per service, response aggregation.`,
              ),
              t(
                `${rec}: thường dùng cả hai tầng: L4 ở ngoài cùng để chịu tải lớn, L7 / API Gateway phía sau để định tuyến. Chi tiết xem trang "Proxy, Gateway, LB" trong mục System design.`,
                `${rec}: usually both layers: L4 at the outermost edge to absorb heavy load, L7 / API Gateway behind it to route. See the "Proxy, Gateway, LB" page in the System design section.`,
              ),
            ],
            href: PRIMER, label: "System Design Primer",
          },
          {
            q: t("Kafka đảm bảo thứ tự và không mất tin bằng cách nào?", "How does Kafka keep ordering and avoid losing messages?"),
            a: [
              t(
                `Thứ tự chỉ được đảm bảo trong một partition, nên đặt message cùng khóa (ví dụ order_id) vào cùng partition. Không mất tin nhờ replication: producer dùng acks=all, topic có replication.factor=3 và min.insync.replicas=2, consumer commit offset sau khi xử lý xong.`,
                `Ordering is guaranteed only within one partition, so put messages with the same key (for example order_id) in the same partition. No loss comes from replication: the producer uses acks=all, the topic has replication.factor=3 and min.insync.replicas=2, and the consumer commits offsets after processing.`,
              ),
              t(
                `${rec}: bật idempotent producer để retry không sinh bản trùng; phía consumer vẫn nên idempotent vì xử lý xong mà chưa kịp commit thì sẽ nhận lại. Xem trang Kafka và Kafka interview để biết chi tiết ISR.`,
                `${rec}: enable the idempotent producer so retries do not create duplicates; keep the consumer idempotent too, since a message processed but not yet committed will be redelivered. See the Kafka page and Kafka interview for ISR details.`,
              ),
            ],
            href: "https://kafka.apache.org/documentation/#semantics", label: "Kafka: message delivery semantics",
          },
          {
            q: t("Distributed lock dùng khi nào và rủi ro gì?", "When to use a distributed lock, and what are the risks?"),
            a: [
              t(
                `Dùng khi nhiều instance cùng sửa một tài nguyên mà database không tự bảo vệ được (chạy job định kỳ chỉ một nơi, chống xử lý trùng). Rủi ro: khóa hết hạn khi tiến trình đang chậm (GC, mạng) khiến hai bên cùng nghĩ mình giữ khóa; Redis chuyển master có thể cấp trùng khóa.`,
                `Use it when several instances modify a resource the database cannot protect by itself (run a scheduled job in only one place, avoid duplicate processing). Risks: the lock expires while the holder is slow (GC, network) so two parties both believe they hold it; a Redis failover can hand out the same lock twice.`,
              ),
              t(
                `${rec}: nếu làm được thì tránh khóa, dùng ràng buộc unique hoặc optimistic lock (cột version) trong database. Cần khóa thật thì thêm fencing token: tài nguyên từ chối thao tác mang token cũ hơn.`,
                `${rec}: avoid the lock if you can and use a unique constraint or optimistic lock (a version column) in the database. If you truly need a lock, add a fencing token so the resource rejects operations carrying an older token.`,
              ),
            ],
            href: "https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html", label: "Kleppmann: distributed locking",
          },
        ],
      },
    ],
  };
}
