import { loadEssay, type PageProps } from "@/lib/load";

const link = "text-primary underline-offset-4 hover:underline";

export default async function Page({ params }: PageProps) {
  const { sources } = await loadEssay((await params).id);
  return (
    <div className="mx-auto w-full max-w-7xl p-4 md:p-8">
      <h1 className="text-xl font-semibold">Nguồn <span className="font-normal text-muted-foreground">{sources.length}</span></h1>
      {sources.length === 0 ? (
        <p className="mt-6 text-muted-foreground">Chưa có nguồn nào.</p>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-xl border bg-card">
          <table className="w-full min-w-[56rem] text-left text-sm">
            <thead className="border-b bg-muted text-muted-foreground">
              <tr>{["Tác giả, năm", "Tên tài liệu", "Loại", "Toàn văn", "Mở", "Câu đang trích"].map((h) => <th key={h} className="px-4 py-2 font-medium">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y align-top">
              {sources.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3 font-medium">{s.authors} ({s.year})</td>
                  <td className="px-4 py-3">{s.title}{s.venue && <span className="block text-muted-foreground italic">{s.venue}</span>}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{s.primary ? "Sơ cấp" : "Thứ cấp"}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${s.fullTextRead ? "bg-st-approved text-st-approved-fg" : "bg-st-pending text-st-pending-fg"}`}>
                      {s.fullTextRead ? "Đã đọc" : "Chưa đọc"}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="grid gap-1">
                      {s.doi && <a className={link} target="_blank" rel="noreferrer" href={`https://doi.org/${s.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//, "")}`}>DOI</a>}
                      {s.url && <a className={link} target="_blank" rel="noreferrer" href={s.url}>Trang gốc</a>}
                      {s.driveFileId && <a className={link} target="_blank" rel="noreferrer" href={`https://drive.google.com/file/d/${s.driveFileId}/view`}>PDF trên Drive</a>}
                    </div>
                  </td>
                  <td className="max-w-md px-4 py-3">
                    {s.citedIn.length ? <ul className="grid gap-1.5 font-essay">{s.citedIn.map((c, i) => <li key={i}>{c}</li>)}</ul> : <span className="text-muted-foreground">Chưa trích</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
