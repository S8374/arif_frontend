'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { api } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';

export function NewsletterForm({ compact = false, dark = false }: { compact?: boolean; dark?: boolean }) {
  const [email, setEmail] = useState('');
  const [pending, setPending] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    try {
      await api.post('/cms/newsletter', { email });
      toast.success('You’re subscribed. Thank you!');
      setEmail('');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setPending(false);
    }
  }
  return (
    <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row">
      <Input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Enter your email address"
        aria-label="Email address"
        className={
          dark
            ? compact
              ? 'h-10 rounded-full border-white/20 bg-white/10 text-white placeholder:text-white/65 focus-visible:ring-white/30'
              : 'h-11 rounded-full border-white/25 bg-white/10 px-4 text-white placeholder:text-white/70 focus-visible:ring-white/35'
            : compact
              ? 'h-9 rounded-full bg-background'
              : 'h-11 rounded-full bg-background px-4'
        }
      />
      <Button
        type="submit"
        disabled={pending}
        className={
          dark
            ? compact
              ? 'h-10 shrink-0 rounded-full bg-[#D8B467] px-5 font-semibold text-[#082118] hover:bg-[#E6C77E]'
              : 'h-11 shrink-0 rounded-full bg-[#D8B467] px-6 font-semibold text-[#082118] hover:bg-[#E6C77E]'
            : compact
              ? 'h-9 shrink-0 rounded-full px-4'
              : 'h-11 shrink-0 rounded-full px-6'
        }
      >
        Subscribe
      </Button>
    </form>
  );
}
