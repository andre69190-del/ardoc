import { MessageSquare } from 'lucide-react';
import FeedbackForm from '../components/future/FeedbackForm';
import { useI18n } from '../i18n/i18n';

export default function FeedbackPage() {
  const { t } = useI18n();
  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-10 h-10 rounded-xl bg-terracotta/10 flex items-center justify-center">
          <MessageSquare size={20} className="text-terracotta" strokeWidth={1.5} />
        </div>
        <div>
          <h1 className="font-serif text-2xl text-waldboden">{t('nav.feedback')}</h1>
          <p className="text-sm text-stein">{t('fb.pageSub')}</p>
        </div>
      </div>
      <FeedbackForm />
    </div>
  );
}
