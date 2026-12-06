import React from 'react';
import { characterById } from '../data/initialData';
import { useSkoolz } from '../context/SkoolzContext';
import { SkoolzCard } from '../components/SkoolzCard';
import { SkoolzBadge } from '../components/SkoolzUi';
import { WorkspaceSection } from '../types/skoolz';
import { WorkspaceFilesSection, WorkspaceFoldersSection } from './workspace/FoldersFilesSections';
import { WorkspaceLearningStudio } from './workspace/LearningStudioSection';
import { NursingCalculatorSection, PflegiasSection, PlannerSection } from './workspace/PflegiasPlannerCalcSections';

export const WorkspaceScreen: React.FC = () => {
  const { theme, workspaceSection, companion, openWorkspaceSection } = useSkoolz();
  const klinge = characterById('edge');

  return (
    <div className="mx-auto max-w-6xl space-y-4 px-4 pt-4 pb-28">
      {/* Klinge Workspace Banner */}
      <SkoolzCard theme={theme} muted>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img src={klinge.imageSrc} alt={klinge.name} className="h-10 w-10 object-contain shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm" style={{ color: klinge.accentColor }}>
                  {klinge.crewAlias}
                </span>
                <SkoolzBadge theme={theme} text="Lernworkspace aktiv" />
              </div>
              <div className="text-xs truncate" style={{ color: theme.textMuted }}>
                {klinge.tagline}
              </div>
            </div>
          </div>
        </div>
      </SkoolzCard>

      {/* Section Tabs */}
      <div
        ref={(el) => companion.anchorRegistry.register('ws_tabs', el)}
        className="flex gap-2 overflow-x-auto pb-1"
      >
        {Object.values(WorkspaceSection).map((section) => {
          const sel = section === workspaceSection;
          return (
            <button
              key={section}
              type="button"
              onClick={() => openWorkspaceSection(section)}
              className="shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition cursor-pointer"
              style={{
                backgroundColor: sel ? theme.accent : theme.surface,
                borderColor: sel ? theme.accent : theme.border,
                color: sel ? theme.onAccent : theme.text,
              }}
            >
              {section}
            </button>
          );
        })}
      </div>

      <div ref={(el) => companion.anchorRegistry.register('ws_content', el)}>
        {workspaceSection === WorkspaceSection.FOLDERS && <WorkspaceFoldersSection />}
        {workspaceSection === WorkspaceSection.FILES && <WorkspaceFilesSection />}
        {workspaceSection === WorkspaceSection.PFLEGIAS && <PflegiasSection />}
        {workspaceSection === WorkspaceSection.PLANNER && <PlannerSection />}
        {workspaceSection === WorkspaceSection.LEARNING && <WorkspaceLearningStudio />}
        {workspaceSection === WorkspaceSection.CALCULATOR && <NursingCalculatorSection />}
      </div>
    </div>
  );
};
