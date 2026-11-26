import { render } from '@maizzle/framework';
import path from 'node:path';

const EMAILS_ROOT = path.resolve(process.cwd(), 'src/lib/emails');

type Templates = {
   'sign-in': { otp: string; magicLinkUrl: string };
   welcome: { url: string };
};

export async function renderEmail<T extends keyof Templates>(
   name: T,
   props: Templates[T] & { logoUrl: string; preview: string },
): Promise<string> {
   const { html } = await render(path.join(EMAILS_ROOT, `${name}.vue`), {
      root: EMAILS_ROOT,
      props,
   });

   return html;
}
