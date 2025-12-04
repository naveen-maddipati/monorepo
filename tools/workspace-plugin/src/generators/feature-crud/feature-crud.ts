import {
  formatFiles,
  generateFiles,
  Tree,
  readProjectConfiguration,
  names,
} from '@nx/devkit';
import * as path from 'path';
import { FeatureCrudGeneratorSchema } from './schema';

export async function featureCrudGenerator(
  tree: Tree,
  options: FeatureCrudGeneratorSchema
) {
  // Get the project configuration
  const projectConfig = readProjectConfiguration(tree, options.project);
  
  // Normalize the feature name
  const normalizedNames = names(options.name);
  
  // Set default directory if not provided
  const directory = options.directory || 'lib/features';
  
  // Determine the target directory
  const featureRoot = path.join(
    projectConfig.sourceRoot || `${projectConfig.root}/src`,
    directory,
    normalizedNames.fileName
  );
  
  // Template substitutions
  const templateOptions = {
    ...options,
    ...normalizedNames,
    tmpl: '', // This removes the .template extension
  };
  
  // Generate files from templates
  generateFiles(
    tree,
    path.join(__dirname, 'files'),
    featureRoot,
    templateOptions
  );
  
  // Format files
  await formatFiles(tree);
  
  return () => {
    console.log(`\n✅ CRUD feature "${options.name}" generated successfully!`);
    console.log(`📁 Location: ${featureRoot}`);
    console.log(`\nNext steps:`);
    console.log(`  1. Import the components in your routing configuration`);
    console.log(`  2. Update the service with your actual API endpoints`);
    console.log(`  3. Customize the model interface with your data structure`);
  };
}

export default featureCrudGenerator;
