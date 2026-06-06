import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Circle, ListTodo } from 'lucide-react';
import { Button } from '@/components/ui/button';

type ChecklistItem = {
    id: string;
    label: string;
    hint?: string;
};

type OnboardingChecklistProps = {
    title: string;
    description: string;
    storageKey: string;
    items: ChecklistItem[];
};

const OnboardingChecklist: React.FC<OnboardingChecklistProps> = ({
    title,
    description,
    storageKey,
    items,
}) => {
    const [doneMap, setDoneMap] = useState<Record<string, boolean>>({});
    const [dismissed, setDismissed] = useState(false);

    useEffect(() => {
        try {
            const raw = localStorage.getItem(storageKey);
            if (!raw) return;
            const parsed = JSON.parse(raw) as { doneMap?: Record<string, boolean>; dismissed?: boolean };
            if (parsed.doneMap) setDoneMap(parsed.doneMap);
            if (parsed.dismissed) setDismissed(true);
        } catch {
            // Ignore malformed localStorage data and continue with defaults.
        }
    }, [storageKey]);

    useEffect(() => {
        localStorage.setItem(storageKey, JSON.stringify({ doneMap, dismissed }));
    }, [doneMap, dismissed, storageKey]);

    const completedCount = useMemo(
        () => items.filter((item) => doneMap[item.id]).length,
        [doneMap, items]
    );

    const progress = items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

    if (dismissed) {
        return null;
    }

    const toggleItem = (id: string) => {
        setDoneMap((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    const markAllDone = () => {
        const next: Record<string, boolean> = {};
        items.forEach((item) => {
            next[item.id] = true;
        });
        setDoneMap(next);
    };

    return (
        <section className="bg-card border border-border rounded-lg p-4 md:p-5 mb-6">
            <div className="flex items-start justify-between gap-3 mb-4">
                <div>
                    <div className="inline-flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground mb-2">
                        <ListTodo className="w-3.5 h-3.5" />
                        Onboarding Checklist
                    </div>
                    <h2 className="text-base md:text-lg font-semibold text-navy">{title}</h2>
                    <p className="text-sm text-muted-foreground mt-1">{description}</p>
                </div>
                <button
                    className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                    onClick={() => setDismissed(true)}
                >
                    Dismiss
                </button>
            </div>

            <div className="mb-4">
                <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs text-muted-foreground">Progress</span>
                    <span className="text-xs font-semibold text-navy">{completedCount}/{items.length} ({progress}%)</span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div className="h-full bg-gold transition-all" style={{ width: `${progress}%` }} />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {items.map((item) => {
                    const checked = !!doneMap[item.id];
                    return (
                        <button
                            key={item.id}
                            onClick={() => toggleItem(item.id)}
                            className={`text-left border rounded-md p-3 transition-colors ${checked ? 'bg-success/5 border-success/30' : 'bg-background border-border hover:bg-muted/20'}`}
                        >
                            <div className="flex items-start gap-2">
                                {checked ? <CheckCircle2 className="w-4 h-4 mt-0.5 text-success" /> : <Circle className="w-4 h-4 mt-0.5 text-muted-foreground" />}
                                <div>
                                    <p className="text-sm font-medium text-foreground">{item.label}</p>
                                    {item.hint && <p className="text-xs text-muted-foreground mt-0.5">{item.hint}</p>}
                                </div>
                            </div>
                        </button>
                    );
                })}
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={markAllDone}>Mark All Done</Button>
                <Button variant="ghost" size="sm" onClick={() => setDoneMap({})}>Reset</Button>
            </div>
        </section>
    );
};

export default OnboardingChecklist;
