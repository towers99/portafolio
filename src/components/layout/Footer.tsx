import { personal } from '../../data/personal';
import { useLanguage } from '../../hooks/useLanguage';
import { Skyline } from '../ui/Skyline';

export function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="relative">
      <Skyline className="h-52" />
      <div className="bg-skyline-ground text-white">
        <div className="shell flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-7">
          <p data-perch="contact" data-perch-x="0.5 0.7 0.3">
            © {new Date().getFullYear()} {personal.name}. {t.footer.rights}
          </p>
          <a href="#home" className="rounded-sm underline underline-offset-4 hover:no-underline">
            {t.footer.top}
          </a>
        </div>
      </div>
    </footer>
  );
}
