import { FormEvent, useState } from 'react';
import { Check, Copy, Mail, Send } from 'lucide-react';

const RECIPIENT_EMAIL = 'ritikshsharma@gmail.com';

const FEEDBACK_TOPICS = [
  'Platform Concept',
  'Analytics Dashboard',
  'Insights & Workflow',
  'General Suggestion',
];

export default function FeedbackFooterSection() {
  const [name, setName] = useState('');
  const [role, setRole] = useState('Competition Judge');
  const [topic, setTopic] = useState(FEEDBACK_TOPICS[0]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submittedMailto, setSubmittedMailto] = useState<string | null>(null);
  const [formattedBody, setFormattedBody] = useState('');
  const [copied, setCopied] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName) {
      setError('Please enter your name before sending feedback.');
      return;
    }
    if (trimmedMessage.length < 8) {
      setError('Please enter at least a brief feedback message (8+ characters).');
      return;
    }

    setError('');

    const subject = `[CREATORIQ Feedback] ${topic} — from ${trimmedName}`;
    const body = [
      `Name: ${trimmedName}`,
      `Role: ${role}`,
      `Topic: ${topic}`,
      '',
      'Feedback:',
      trimmedMessage,
      '',
      '---',
      'Sent via CREATORIQ Feedback Form',
    ].join('\n');

    const mailtoHref = `mailto:${RECIPIENT_EMAIL}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    setFormattedBody(body);
    setSubmittedMailto(mailtoHref);

    // Trigger user's email client without using window.open
    const link = document.createElement('a');
    link.href = mailtoHref;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`To: ${RECIPIENT_EMAIL}\n\n${formattedBody}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handleReset = () => {
    setSubmittedMailto(null);
    setMessage('');
    setCopied(false);
    setError('');
  };

  return (
    <footer id="feedback" className="bg-[#060914] pt-16 pb-12 lg:pt-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Column: Conclusion Statement */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-wide text-[#60A5FA]">
              Feedback
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Share your thoughts on CREATORIQ.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#B4C0DB]">
              Send suggestions on the analytics dashboard, growth &amp; ROI calculators, or creator
              workflow directly to the project inbox.
            </p>

            <div className="mt-8 border-t border-white/10 pt-6">
              <p className="text-xs font-medium text-[#8D9BB9]">Feedback Destination</p>
              <a
                href={`mailto:${RECIPIENT_EMAIL}`}
                className="mt-2 inline-flex items-center gap-2 font-mono text-sm text-[#93C5FD] hover:text-white transition-colors"
              >
                <Mail className="h-4 w-4 shrink-0" />
                <span>{RECIPIENT_EMAIL}</span>
              </a>
            </div>
          </div>

          {/* Right Column: Interactive Feedback Form */}
          <div className="lg:col-span-7">
            <div className="rounded-xl border border-white/10 bg-[#0B1122] p-6 sm:p-8">
              <h3 className="font-display text-xl font-semibold text-white">
                Share Feedback on CREATORIQ
              </h3>
              <p className="mt-1.5 text-sm text-[#94A3B8]">
                Feedback submitted here prepares a direct email addressed to{' '}
                <span className="font-mono text-[#CBD5E1]">{RECIPIENT_EMAIL}</span>.
              </p>

              {submittedMailto ? (
                <div className="mt-6 rounded-lg border border-[#3B82F6]/40 bg-[#0E1733] p-5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <Check className="h-4 w-4 text-[#34D399]" />
                    <span>Feedback Ready for {RECIPIENT_EMAIL}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">
                    Your email draft has been opened for{' '}
                    <span className="font-mono text-white">{RECIPIENT_EMAIL}</span>. If your browser
                    or screen-share device does not have a default mail app linked, you can copy
                    the formatted feedback below.
                  </p>

                  <pre className="mt-4 max-h-40 overflow-y-auto rounded-lg border border-white/10 bg-[#060914] p-3 font-mono text-xs leading-relaxed text-[#CBD5E1] whitespace-pre-wrap">
                    {formattedBody}
                  </pre>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <a
                      href={submittedMailto}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3B82F6] transition-colors whitespace-nowrap shrink-0"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      <span>Open Email App</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#060914] px-4 py-2 text-xs font-medium text-white hover:border-white/30 transition-colors whitespace-nowrap shrink-0"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#34D399]" />
                          <span>Copied to Clipboard</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy Feedback</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="rounded-lg px-3 py-2 text-xs font-medium text-[#94A3B8] hover:text-white transition-colors whitespace-nowrap shrink-0"
                    >
                      Write Another
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="fb-name" className="block text-xs font-medium text-[#CBD5E1]">
                        Your Name
                      </label>
                      <input
                        id="fb-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your name"
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#060914] px-3.5 py-2.5 text-sm text-white placeholder-[#64748B] focus:border-[#3B82F6] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="fb-role" className="block text-xs font-medium text-[#CBD5E1]">
                        Your Perspective
                      </label>
                      <select
                        id="fb-role"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#060914] px-3.5 py-2.5 text-sm text-white focus:border-[#3B82F6] focus:outline-none"
                      >
                        <option value="Competition Judge">Competition Judge</option>
                        <option value="Content Creator">Content Creator</option>
                        <option value="Mentor / Educator">Mentor / Educator</option>
                        <option value="Visitor">Visitor</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-[#CBD5E1]">Feedback Topic</span>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {FEEDBACK_TOPICS.map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setTopic(item)}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            topic === item
                              ? 'border-[#3B82F6] bg-[#132046] text-white'
                              : 'border-white/10 bg-[#060914] text-[#94A3B8] hover:text-white'
                          }`}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="fb-message" className="block text-xs font-medium text-[#CBD5E1]">
                      Feedback Message
                    </label>
                    <textarea
                      id="fb-message"
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share thoughts on the platform concept, analytics walkthrough, or suggestions..."
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#060914] px-3.5 py-2.5 text-sm text-white placeholder-[#64748B] focus:border-[#3B82F6] focus:outline-none"
                    />
                  </div>

                  {error && (
                    <p role="alert" className="text-xs font-medium text-[#FBBF24]">
                      {error}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <p className="text-xs text-[#8D9BB9]">
                      Addressed to <span className="font-mono text-[#CBD5E1]">{RECIPIENT_EMAIL}</span>
                    </p>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3B82F6] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
                    >
                      <Send className="h-4 w-4" />
                      <span>Send Feedback</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Quiet Footer */}
        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-[#8D9BB9] sm:flex-row sm:items-center">
          <div>
            <span className="font-display font-bold text-white">CREATORIQ</span>
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            <span>Grow Smarter. Create Better.</span>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <a href="#process" className="hover:text-white transition-colors whitespace-nowrap">
              Process
            </a>
            <a href="#dashboard" className="hover:text-white transition-colors whitespace-nowrap">
              Dashboard
            </a>
            <a href="#calculators" className="hover:text-white transition-colors whitespace-nowrap">
              Calculators
            </a>
            <a href="#insights" className="hover:text-white transition-colors whitespace-nowrap">
              Insights
            </a>
            <a href="#future-scope" className="hover:text-white transition-colors whitespace-nowrap">
              Future Scope
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
