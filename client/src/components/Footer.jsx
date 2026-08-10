function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-300/15 bg-background/78 backdrop-blur-xl">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 text-sm text-slate-600 sm:px-6 md:grid-cols-[1fr_auto] md:items-center lg:px-8">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-gradient text-sm font-bold text-white shadow-glow">
            P
          </span>
          <div>
            <p className="font-semibold text-slate-950">Prashikshan</p>
            <p className="text-xs text-slate-500">Academia Industry Interface Platform</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3 md:justify-end">
          {["Students", "Companies", "Faculty"].map((item) => (
            <span key={item} className="rounded-full border border-slate-300/18 bg-slate-100/60 px-3 py-1 text-xs font-semibold text-slate-600">
              {item}
            </span>
          ))}
        </div>
        <p className="md:col-span-2">&copy; {currentYear} Prashikshan. Built for connected training outcomes.</p>
      </div>
    </footer>
  );
}
export default Footer;
