import { Flow } from "@/components/Flow";
import type { InterviewData } from "@/components/InterviewList";
import type { Locale } from "@/lib/notebook";

const SC = "https://nextjs.org/docs/app/getting-started/server-and-client-components";
const CACHE = "https://nextjs.org/docs/app/getting-started/caching";
const LAYOUT = "https://nextjs.org/docs/app/getting-started/layouts-and-pages";
const ROUTE = "https://nextjs.org/docs/app/getting-started/route-handlers";
const MUTATE = "https://nextjs.org/docs/app/getting-started/mutating-data";
const META = "https://nextjs.org/docs/app/getting-started/metadata-and-og-images";
const LINK = "https://nextjs.org/docs/app/api-reference/components/link";
const INTERCEPT = "https://nextjs.org/docs/app/api-reference/file-conventions/intercepting-routes";

export default function build(l: Locale): InterviewData {
  const t = (vi: string, en: string) => (l === "vi" ? vi : en);
  return {
    eyebrow: t("phỏng vấn · next.js", "interview · next.js"),
    title: t("Phỏng vấn Next.js", "Next.js interview"),
    lede: t(
      "Bấm vào câu hỏi để xem đáp án, ví dụ và sơ đồ. Nội dung theo docs hiện tại của Next.js (có Cache Components); luôn kiểm tra phiên bản dự án.",
      "Click a question to see the answer, an example and a diagram. Content follows the current Next.js docs (with Cache Components); always check the project's version.",
    ),
    sections: [
      {
        id: "nx-basic",
        title: t("Cơ bản", "Basics"),
        items: [
          {
            q: t("Layout khác page, params là gì?", "Layout vs page, and what is params?"),
            a: t(
              "Layout dùng chung cho nhiều page, giữ state và không render lại khi điều hướng. Thư mục là đoạn URL; [slug] là dynamic segment, params là Promise nên phải await. Dùng searchParams thì page phụ thuộc request nên render động.",
              "A layout is shared by several pages, keeps state and does not re-render on navigation. Folders are URL segments; [slug] is a dynamic segment and params is a Promise you must await. Using searchParams makes the page depend on the request, so it renders dynamically.",
            ),
            code: [
              { lang: "text", src: `app/
      layout.tsx              # ${t("root layout (bắt buộc có html, body)", "root layout (must contain html, body)")}
      blog/
        layout.tsx            # ${t("layout lồng cho /blog", "nested layout for /blog")}
        page.tsx              # /blog
        [slug]/page.tsx       # /blog/hello` },
              { lang: "tsx", src: `export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
      const { slug } = await params;     // ${t("params là Promise", "params is a Promise")}
      const post = await getPost(slug);
      return <h1>{post.title}</h1>;
    }` },
            ],
            href: LAYOUT, label: "Layouts and Pages",
          },
          {
            q: t("Muốn SEO danh sách sản phẩm thì render kiểu nào: SSR, SSG, ISR hay CSR?", "Which rendering for a SEO-friendly product list: SSR, SSG, ISR or CSR?"),
            a: t(
              "SEO (Search Engine Optimization, tối ưu cho công cụ tìm kiếm) cần HTML đã có sẵn nội dung khi server trả về. SSR (Server-Side Rendering) render lại mỗi request, hợp dữ liệu hay đổi (giá, tồn kho). SSG (Static Site Generation) render sẵn lúc build. ISR (Incremental Static Regeneration) là SSG nhưng làm mới theo chu kỳ (revalidate). CSR (Client-Side Rendering, fetch trong useEffect) trả HTML rỗng nên SEO kém dù Google có chạy được JavaScript. Trong App Router, Server Component async đã render ở server; cache: 'no-store' cho SSR đúng nghĩa, next.revalidate cho ISR.",
              "SEO (Search Engine Optimization) needs the HTML to already contain the content when the server responds. SSR (Server-Side Rendering) renders on every request, good for fast-changing data (price, stock). SSG (Static Site Generation) renders at build time. ISR (Incremental Static Regeneration) is SSG refreshed on an interval (revalidate). CSR (Client-Side Rendering, fetching in useEffect) returns empty HTML, so SEO is poor even though Google can run JavaScript. In the App Router an async Server Component already renders on the server; use cache: 'no-store' for true SSR and next.revalidate for ISR.",
            ),
            code: { lang: "tsx", src: `// app/products/page.tsx  (${t("Server Component, không cần 'use client'", "Server Component, no 'use client' needed")})
    export default async function ProductsPage() {
      const res = await fetch("https://api.example.com/products", {
        next: { revalidate: 60 },          // ISR: ${t("làm mới tối đa mỗi 60 giây", "refresh at most every 60s")}
        // cache: "no-store",              // SSR: ${t("render mỗi request", "render on every request")}
      });
      const products: { id: string; name: string }[] = await res.json();
      return <ul>{products.map((p) => <li key={p.id}>{p.name}</li>)}</ul>;
    }
    // ${t("Kiểm tra: View Page Source phải thấy tên sản phẩm trong HTML", "Check: View Page Source must show product names in the HTML")}` },
            href: CACHE, label: "Caching",
          },
          {
            q: t("Chuyển trang: dùng Link hay onClick? Khác gì với SEO?", "Navigating: Link or onClick? What changes for SEO?"),
            a: t(
              "Google lần theo thẻ a có href. Link của Next.js vẫn render ra a thật, lại thêm chuyển trang không tải lại và prefetch. Chỉ dùng onClick với router.push thì HTML không có link: Google không thấy trang chi tiết, và người dùng không mở tab mới hay copy link được. Dùng Link cho điều hướng, onClick cho việc phụ (tracking, mở modal).",
              "Google follows a tags with an href. Next.js Link still renders a real a tag, plus client-side navigation and prefetching. With only onClick and router.push the HTML has no link: Google never finds the detail page, and users cannot open a new tab or copy the link. Use Link for navigation and onClick for side actions (tracking, opening a modal).",
            ),
            code: { lang: "tsx", src: `import Link from "next/link";

    // ${t("Tốt cho SEO: có thẻ a thật trong HTML", "Good for SEO: a real a tag in the HTML")}
    <Link href={"/products/" + p.id}>{p.name}</Link>

    // ${t("Kém: HTML không có link nào", "Poor: no link in the HTML")}
    <li onClick={() => router.push("/products/" + p.id)}>{p.name}</li>` },
            href: LINK, label: "Link component",
          },
          {
            q: t("Server Component khác Client Component?", "Server Component vs Client Component?"),
            a: t(
              "Layout và page mặc định là Server Component: lấy dữ liệu gần nguồn, giữ được secret (API key), giảm JavaScript gửi về trình duyệt. Client Component ('use client') dùng khi cần state, event handler, useEffect, API chỉ có ở trình duyệt hoặc custom Hook.",
              "Layouts and pages are Server Components by default: fetch data close to the source, keep secrets (API keys) and send less JavaScript to the browser. Client Components ('use client') are for state, event handlers, useEffect, browser-only APIs or custom Hooks.",
            ),
            diagram: <Flow id="nxsc" label="Server to Client Component" steps={[
              { title: "Server Component", sub: t("fetch, secret", "fetch, secrets"), hl: true },
              { title: "props", sub: t("phải serialize được", "must be serializable") },
              { title: "Client Component", sub: "state, onClick" },
            ]} />,
            code: [
              { lang: "tsx", src: `// app/[id]/page.tsx  (${t("Server Component", "Server Component")})
    export default async function Page({ params }: { params: Promise<{ id: string }> }) {
      const { id } = await params;
      const post = await getPost(id);          // ${t("chạy trên server", "runs on the server")}
      return <LikeButton likes={post.likes} />;
    }` },
              { lang: "tsx", src: `// app/ui/like-button.tsx
    "use client";
    import { useState } from "react";

    export default function LikeButton({ likes }: { likes: number }) {
      const [n, setN] = useState(likes);
      return <button onClick={() => setN(n + 1)}>{n}</button>;
    }` },
            ],
            href: SC, label: "Server and Client Components",
          },
          {
            q: t("'use client' có làm mất SSR không? Khi nào bắt buộc phải dùng?", "Does 'use client' disable SSR? When is it required?"),
            a: t(
              "Không mất. Client Component vẫn được render HTML ở server lần đầu, sau đó trình duyệt tải JavaScript để hydrate (gắn event handler). Bắt buộc khi dùng hook (useState, useEffect, useRef, useContext), event handler (onClick, onChange) hoặc API trình duyệt (window, localStorage). Cái giá là thêm JavaScript gửi xuống, nên đặt 'use client' ở component lá, sát chỗ cần tương tác.",
              "No. A Client Component is still rendered to HTML on the server for the first load, then the browser downloads JavaScript to hydrate it (attach event handlers). It is required for hooks (useState, useEffect, useRef, useContext), event handlers (onClick, onChange) or browser APIs (window, localStorage). The cost is more JavaScript sent down, so put 'use client' on leaf components close to the interaction.",
            ),
            href: SC, label: "Server and Client Components",
          },
        ],
      },
      {
        id: "nx-mid",
        title: t("Trung cấp", "Intermediate"),
        items: [
          {
            q: t("Làm SEO riêng cho từng trang sản phẩm thế nào?", "How do you do per-page SEO for product pages?"),
            a: t(
              "Mỗi trang cần title và description riêng: dùng generateMetadata (chạy ở server, await được params). Thêm app/sitemap.ts để liệt kê URL, và JSON-LD (JSON for Linked Data, dữ liệu có cấu trúc, schema Product) để Google hiện giá, đánh giá. URL nên dùng slug thay vì id. Link giữa các trang phải là thẻ a thật.",
              "Each page needs its own title and description: use generateMetadata (runs on the server, can await params). Add app/sitemap.ts to list URLs, and JSON-LD (JSON for Linked Data, structured data, Product schema) so Google can show price and ratings. Prefer slugs over ids in URLs. Links between pages must be real a tags.",
            ),
            code: { lang: "tsx", src: `// app/products/[slug]/page.tsx
    import type { Metadata } from "next";

    export async function generateMetadata(
      { params }: { params: Promise<{ slug: string }> },
    ): Promise<Metadata> {
      const { slug } = await params;
      const p = await getProduct(slug);
      return { title: p.name, description: p.description };
    }

    export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
      const { slug } = await params;
      const p = await getProduct(slug);
      const jsonLd = { "@context": "https://schema.org", "@type": "Product", name: p.name };
      return (
        <>
          <h1>{p.name}</h1>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        </>
      );
    }` },
            href: META, label: "Metadata and OG images",
          },
          {
            q: t("'use client' đặt ranh giới ở đâu?", "Where does 'use client' draw the boundary?"),
            a: t(
              "Là ranh giới giữa hai module graph: mọi thứ file đó import và component nó render trực tiếp vào bundle client. Chỉ nên gắn ở file component tương tác chứ không gắn cả layout.",
              "Between two module graphs: everything the file imports and the components it renders directly go into the client bundle. Put it on the interactive component file, not on a whole layout.",
            ),
            code: { lang: "tsx", src: `// app/layout.tsx  (Server Component)
    import Search from "./search";   // ${t("Client Component", "Client Component")}
    import Logo from "./logo";       // ${t("vẫn là Server Component", "stays a Server Component")}

    export default function Layout({ children }: { children: React.ReactNode }) {
      return (
        <>
          <nav><Logo /><Search /></nav>
          <main>{children}</main>
        </>
      );
    }` },
            href: SC, label: "Server and Client Components",
          },
          {
            q: t("Click sản phẩm để mở modal nhưng vẫn muốn SEO thì làm sao?", "How do you open a modal on click while keeping SEO?"),
            a: t(
              "Giữ thẻ a href tới trang chi tiết (để Google lần theo), rồi trong Client Component dùng onClick + e.preventDefault() + useState để mở modal. Server vẫn render HTML danh sách (SSR); chuột giữa, mở tab mới hoặc tắt JavaScript vẫn vào được trang chi tiết. Dữ liệu truyền từ Server sang Client Component phải serialize được (không truyền hàm).",
              "Keep an a href to the detail page (so Google can follow it), then in a Client Component use onClick + e.preventDefault() + useState to open the modal. The server still renders the list HTML (SSR); middle-click, a new tab or disabled JavaScript still reach the detail page. Data passed from a Server to a Client Component must be serializable (no functions).",
            ),
            code: { lang: "tsx", src: `// app/products/product-item.tsx
    "use client";
    import { useState } from "react";

    export default function ProductItem({ p }: { p: { id: string; name: string; description: string } }) {
      const [open, setOpen] = useState(false);
      return (
        <li>
          <a
            href={"/products/" + p.id}
            onClick={(e) => { e.preventDefault(); setOpen(true); }}
          >
            {p.name}
          </a>
          {open && (
            <div role="dialog">
              <h2>{p.name}</h2>
              <p>{p.description}</p>
              <button onClick={() => setOpen(false)}>Close</button>
            </div>
          )}
        </li>
      );
    }` },
            href: SC, label: "Server and Client Components",
          },
          {
            q: t("Không dùng 'use client' thì mở modal bằng cách nào?", "How can you open a modal without 'use client'?"),
            a: t(
              "Có 3 cách. (1) Thuộc tính popover của HTML: nút có popovertarget, trình duyệt tự mở/đóng, không cần JavaScript, nội dung nằm sẵn trong HTML nên tốt cho SEO. (2) URL làm state: Link tới ?product=123, Server Component đọc searchParams rồi render modal; có URL riêng, nút Back đóng modal, nhưng mỗi lần mở là một request. (3) Intercepting Routes (@modal, (.)products/[id]): click thì hiện trang chi tiết dạng modal, vào thẳng URL thì ra trang đầy đủ; cấu hình phức tạp hơn. Có animation, form, state phức tạp thì dùng 'use client'.",
              "Three ways. (1) The HTML popover attribute: a button with popovertarget, the browser opens/closes it with no JavaScript, and the content is already in the HTML so it is SEO-friendly. (2) URL as state: a Link to ?product=123, the Server Component reads searchParams and renders the modal; it has its own URL and Back closes it, but each open is a request. (3) Intercepting Routes (@modal, (.)products/[id]): clicking shows the detail page as a modal, visiting the URL directly shows the full page; more setup. For animation, forms or complex state use 'use client'.",
            ),
            code: [
              { lang: "tsx", src: `// (1) popover: Server Component, ${t("không JavaScript", "no JavaScript")}
    <button popovertarget={"m-" + p.id}>{p.name}</button>
    <div id={"m-" + p.id} popover="auto">
      <h2>{p.name}</h2>
      <button popovertarget={"m-" + p.id} popovertargetaction="hide">Close</button>
    </div>` },
              { lang: "tsx", src: `// (2) searchParams
    export default async function Page({ searchParams }: { searchParams: Promise<{ product?: string }> }) {
      const { product } = await searchParams;
      return product ? <Modal id={product} /> : null;   // <Link href="/products?product=123">
    }` },
            ],
            href: INTERCEPT, label: "Intercepting Routes",
          },
          {
            q: t("Biến môi trường và secret?", "Environment variables and secrets?"),
            a: t(
              "Chỉ biến có tiền tố NEXT_PUBLIC_ vào bundle client; biến khác bị thay bằng chuỗi rỗng. Gói server-only làm việc import nhầm code server vào Client Component báo lỗi lúc build.",
              "Only variables prefixed with NEXT_PUBLIC_ reach the client bundle; the rest are replaced with an empty string. The server-only package makes importing server code into a Client Component a build-time error.",
            ),
            code: { lang: "ts", src: `// lib/data.ts
    import "server-only";           // ${t("import vào Client Component sẽ lỗi lúc build", "importing this in a Client Component fails the build")}

    export async function getData() {
      const res = await fetch("https://external-service.com/data", {
        headers: { authorization: process.env.API_KEY! },   // ${t("không lộ ra client", "never reaches the client")}
      });
      return res.json();
    }` },
            href: SC, label: "Server and Client Components",
          },
          {
            q: t("Route Handler dùng khi nào?", "When do you use a Route Handler?"),
            a: t(
              "Viết endpoint bằng Request và Response chuẩn trong route.ts (GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS). Mặc định không cache. Không đặt route.ts cùng cấp với page.",
              "To write an endpoint with the standard Request and Response in route.ts (GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS). Not cached by default. A route.ts cannot sit at the same level as a page.",
            ),
            code: { lang: "ts", src: `// app/api/items/route.ts
    export async function GET() {
      const items = await getItems();
      return Response.json({ items });
    }

    export async function POST(request: Request) {
      const body = await request.json();
      return Response.json(await createItem(body), { status: 201 });
    }` },
            href: ROUTE, label: "Route Handlers",
          },
        ],
      },
      {
        id: "nx-adv",
        title: t("Nâng cao", "Advanced"),
        items: [
          {
            q: t("Server Action là gì? Cần lưu ý gì?", "What is a Server Action? What to watch out for?"),
            a: t(
              "Hàm async chạy trên server, đánh dấu 'use server', gọi qua form action hoặc event handler, luôn dùng POST. Vì gọi được bằng POST trực tiếp, phải kiểm tra xác thực và phân quyền trong từng action. Sau khi đổi dữ liệu dùng revalidatePath hoặc revalidateTag, redirect.",
              "An async function that runs on the server, marked 'use server', invoked via a form action or event handler, always over POST. Because it can be hit with a direct POST, check authentication and authorization inside every action. After mutating, use revalidatePath or revalidateTag, then redirect.",
            ),
            code: [
              { lang: "ts", src: `// app/actions.ts
    "use server";
    import { revalidatePath } from "next/cache";
    import { redirect } from "next/navigation";

    export async function createPost(formData: FormData) {
      const session = await auth();
      if (!session?.user) throw new Error("Unauthorized");   // ${t("luôn kiểm tra quyền", "always check permissions")}

      await db.post.create({ data: { title: String(formData.get("title")) } });
      revalidatePath("/posts");
      redirect("/posts");
    }` },
              { lang: "tsx", src: `import { createPost } from "@/app/actions";

    export function Form() {
      return (
        <form action={createPost}>
          <input name="title" />
          <button type="submit">Create</button>
        </form>
      );
    }` },
            ],
            href: MUTATE, label: "Mutating Data",
          },
          {
            q: t("Server Action có dùng để mở modal được không?", "Can a Server Action open a modal?"),
            a: t(
              "Không nên. Server Action dùng để ghi dữ liệu lên server (lưu form, hủy đơn, thêm giỏ hàng). Mở/đóng modal là việc điều khiển giao diện ở trình duyệt, không cần server. Ép dùng thì phải đi vòng: form gửi lên, server redirect tới ?product=123, render lại, thực chất giống cách searchParams nhưng thừa một bước. Kết hợp thực tế: modal mở bằng useState, bên trong có nút 'Thêm vào giỏ' dùng Server Action.",
              "Not a good fit. A Server Action is for writing data to the server (saving a form, cancelling an order, adding to a cart). Opening or closing a modal is UI control in the browser and needs no server. Forcing it means a detour: the form posts, the server redirects to ?product=123 and re-renders, which is the searchParams approach with an extra step. In practice: open the modal with useState and put an 'Add to cart' button inside it that uses a Server Action.",
            ),
            code: { lang: "tsx", src: `// ${t("Bên trong modal: ghi dữ liệu bằng Server Action", "Inside the modal: write data with a Server Action")}
    <form action={addToCart}>
      <input type="hidden" name="productId" value={p.id} />
      <button type="submit">Add to cart</button>
    </form>` },
            href: MUTATE, label: "Mutating Data",
          },
          {
            q: t("Lồng Server Component vào Client Component?", "How do you nest a Server Component inside a Client Component?"),
            a: t(
              "Truyền Server Component qua children (hoặc prop khác): nó được render trên server, Client Component nhận kết quả đã render. Import trực tiếp thì nó thành một phần của bundle client.",
              "Pass it through children (or another prop): it is rendered on the server and the Client Component receives the rendered output. Importing it directly makes it part of the client bundle.",
            ),
            code: [
              { lang: "tsx", src: `// modal.tsx
    "use client";
    export default function Modal({ children }: { children: React.ReactNode }) {
      return <div>{children}</div>;
    }` },
              { lang: "tsx", src: `// page.tsx  (Server Component)
    import Modal from "./modal";
    import Cart from "./cart";        // ${t("Server Component, lấy dữ liệu trên server", "Server Component, fetches on the server")}

    export default function Page() {
      return <Modal><Cart /></Modal>;
    }` },
            ],
            href: SC, label: "Server and Client Components",
          },
          {
            q: t("Dùng Context ở đâu?", "Where do you use Context?"),
            a: t(
              "Context không dùng được trong Server Component. Tạo provider là Client Component nhận children và đặt càng sâu càng tốt (bọc children, không bọc cả html).",
              "Context is not supported in Server Components. Create a provider as a Client Component that accepts children and render it as deep as possible (wrap children, not the whole html).",
            ),
            code: [
              { lang: "tsx", src: `// theme-provider.tsx
    "use client";
    import { createContext } from "react";
    export const ThemeContext = createContext({});

    export default function ThemeProvider({ children }: { children: React.ReactNode }) {
      return <ThemeContext.Provider value="dark">{children}</ThemeContext.Provider>;
    }` },
              { lang: "tsx", src: `// app/layout.tsx
    export default function RootLayout({ children }: { children: React.ReactNode }) {
      return (
        <html>
          <body><ThemeProvider>{children}</ThemeProvider></body>
        </html>
      );
    }` },
            ],
            href: SC, label: "Server and Client Components",
          },
          {
            q: t("Hydration và RSC Payload là gì?", "What are hydration and the RSC Payload?"),
            a: t(
              "RSC (React Server Components) Payload là biểu diễn nén của cây Server Component đã render, kèm chỗ trống cho Client Component. Lần tải đầu: HTML hiển thị ngay, RSC Payload đối chiếu hai cây, JavaScript hydrate (gắn event handler) để trang tương tác.",
              "The RSC (React Server Components) Payload is a compact serialized form of the rendered Server Component tree with placeholders for Client Components. On first load: HTML shows immediately, the RSC Payload reconciles both trees, and JavaScript hydrates (attaches event handlers) to make the page interactive.",
            ),
            diagram: <Flow id="nxhy" label="First load" steps={[
              { title: "HTML", sub: t("hiện ngay, chưa tương tác", "shown now, not interactive") },
              { title: "RSC Payload", sub: t("đối chiếu hai cây", "reconcile both trees") },
              { title: "JavaScript", sub: t("hydrate: gắn event", "hydrate: attach events"), hl: true },
            ]} />,
            href: SC, label: "Server and Client Components",
          },
          {
            q: t("Cache trong Next.js hiện nay?", "How does caching work in Next.js now?"),
            a: t(
              "Với Cache Components (cacheComponents: true, mặc định ở app mới theo docs, ra từ 16.0), dùng directive 'use cache' cho hàm hoặc component kèm cacheLife; dữ liệu cần tươi mỗi request thì bọc Suspense. Mô hình cũ có hướng dẫn riêng, kiểm tra phiên bản dự án trước khi trả lời.",
              "With Cache Components (cacheComponents: true, the default for new apps per the docs, introduced in 16.0), use the 'use cache' directive on a function or component together with cacheLife; wrap data that must be fresh per request in Suspense. The previous model has its own guide, so check the project's version before answering.",
            ),
            code: [
              { lang: "ts", src: `// next.config.ts
    const nextConfig = { cacheComponents: true };
    export default nextConfig;` },
              { lang: "tsx", src: `import { cacheLife } from "next/cache";
    import { Suspense } from "react";

    async function getUsers() {
      "use cache";                  // ${t("cache kết quả hàm", "cache the function result")}
      cacheLife("hours");
      return db.query("SELECT * FROM users");
    }

    export default function Page() {
      return (
        <Suspense fallback={<p>Loading...</p>}>   {/* ${t("phần cần dữ liệu tươi mỗi request", "parts that need fresh data per request")} */}
          <LatestPosts />
        </Suspense>
      );
    }` },
            ],
            href: CACHE, label: "Caching",
          },
        ],
      },
    ],
  };
}
