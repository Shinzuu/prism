import SectionedDemoForm, { type DemoRequest } from './Component';

// A sales-contact form on a pricing page: different groups, a different market list, the answers posted to your API.
async function send(request: DemoRequest) {
  await fetch('/api/demo-requests', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(request) });
}

export default function Example() {
  return (
    <SectionedDemoForm
      title="Talk to sales"
      companyLabel="Your team"
      markets={['Agencies', 'Retail', 'Healthcare', 'Other']}
      marketPlaceholder="Pick an industry"
      submitLabel="Send"
      sentMessage="Sent. Check your inbox for a calendar link."
      onProgress={(done) => console.log('required answers', done, 'of 3')}
      onSubmit={send}
    />
  );
}
