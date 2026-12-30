import yaml from 'js-yaml';
import gradingYaml from '@/data/gradingSystem.yaml?raw';
import gradingTiersYaml from '@/data/gradingTiers.yaml?raw';

const gradingContent = yaml.load(gradingYaml);
const gradingTiers = yaml.load(gradingTiersYaml).tiers;

export function getGradingContent() {
  return gradingContent.grading;
}

export function getGradingTiers() {
  return gradingTiers;
}
