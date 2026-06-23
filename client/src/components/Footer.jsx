// Footer gives the application a simple professional closing section.
function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-slate-600 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <p>&copy; {currentYear} Prashikshan. All rights reserved.</p>
        <p>Academia Industry Interface Platform</p>
      </div>
    </footer>
  );
}

export default Footer;
