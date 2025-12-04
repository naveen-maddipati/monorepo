import { createTreeWithEmptyWorkspace } from '@nx/devkit/testing';
import { Tree, readProjectConfiguration } from '@nx/devkit';

import { featureCrudGenerator } from './feature-crud';
import { FeatureCrudGeneratorSchema } from './schema';

describe('feature-crud generator', () => {
  let tree: Tree;
  const options: FeatureCrudGeneratorSchema = { name: 'test' };

  beforeEach(() => {
    tree = createTreeWithEmptyWorkspace();
  });

  it('should run successfully', async () => {
    await featureCrudGenerator(tree, options);
    const config = readProjectConfiguration(tree, 'test');
    expect(config).toBeDefined();
  });
});
