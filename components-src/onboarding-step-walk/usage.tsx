import OnboardingStepWalk, { type WalkLane, type WalkStep } from './Component';

// A hiring page: how an application moves, with the candidate's turns and the company's turns on separate tracks.
const lanes: WalkLane[] = [
  { id: 'you', label: 'Candidate' },
  { id: 'us', label: 'Hiring team' },
];
const steps: WalkStep[] = [
  { lane: 'you', title: 'Apply', line: 'A CV and two short answers.' },
  { lane: 'us', title: 'Screen', line: 'We reply within five days.' },
  { lane: 'you', title: 'Take-home', line: 'Two hours, paid.' },
  { lane: 'us', title: 'Offer', line: 'A call, then the paperwork.' },
];

export default function Example() {
  return (
    <OnboardingStepWalk
      title="How hiring works"
      intro="Four steps, about three weeks."
      lanes={lanes}
      steps={steps}
      stepMs={2400}
      onStepChange={(i) => console.log('showing step', i + 1)}
    />
  );
}
