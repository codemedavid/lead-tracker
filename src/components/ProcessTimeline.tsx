import { Check, Phone, MessageSquare, Users, Calendar, HandshakeIcon, Trophy } from 'lucide-react';

const steps = [
  { id: 'contact', label: 'Contact Made', icon: Phone, description: 'Initial outreach completed' },
  { id: 'interest', label: 'Initial Interest', icon: MessageSquare, description: 'Lead shows interest' },
  { id: 'intro', label: 'First Intro Meet', icon: Users, description: 'Discovery call/meeting' },
  { id: 'followup', label: 'Follow Up Meeting', icon: Calendar, description: 'Detailed discussion' },
  { id: 'workshop', label: 'Workshop Stage', icon: HandshakeIcon, description: 'Proposal presentation' },
  { id: 'won', label: 'Won', icon: Trophy, description: 'Deal closed successfully' },
];

interface ProcessTimelineProps {
  currentStep?: string;
}

export function ProcessTimeline({ currentStep = 'contact' }: ProcessTimelineProps) {
  const currentIndex = steps.findIndex(s => s.id === currentStep);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-slate-200 dark:border-gray-700 p-6">
      <h3 className="font-semibold text-slate-800 dark:text-white mb-1">
        How we get things done
      </h3>
      <p className="text-sm text-slate-500 dark:text-gray-400 mb-6">
        Our team follows a six step process while approaching a potential client
      </p>

      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-3.5 top-2 bottom-2 w-0.5 bg-slate-200 dark:bg-gray-700" />

        {/* Steps */}
        <div className="space-y-4">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isCompleted = index <= currentIndex;
            const isCurrent = index === currentIndex;

            return (
              <div key={step.id} className="flex items-start gap-4 relative">
                {/* Dot/Icon */}
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 relative z-10 transition-colors ${
                    isCompleted
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-200 dark:bg-gray-700 text-slate-400 dark:text-gray-500'
                  } ${isCurrent ? 'ring-4 ring-blue-100 dark:ring-blue-900/30' : ''}`}
                >
                  {isCompleted ? (
                    <Check size={14} />
                  ) : (
                    <Icon size={14} />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 pt-0.5">
                  <h4
                    className={`text-sm font-medium ${
                      isCompleted
                        ? 'text-slate-800 dark:text-white'
                        : 'text-slate-500 dark:text-gray-400'
                    }`}
                  >
                    {step.label}
                  </h4>
                  {isCurrent && (
                    <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
                      {step.description}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
