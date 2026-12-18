import { useGLTF, useTexture } from '@react-three/drei';

export const MODEL_PATHS = {
  retroComputerSetup: '/assets/models/retro_computer_setup_free/scene.gltf',
  simpleOfficeDesk: '/assets/models/simple_office_desk_free/scene.gltf',
  oldLeatherOfficeChair: '/assets/models/old_leather_office_chair/scene.gltf',
  dustyOldBookshelf: '/assets/models/dusty_old_bookshelf_free/scene.gltf',
  deskLamp: '/assets/models/desk_lamp/scene.gltf',
  usedCoffeeMug: '/assets/models/game_ready_-_used_coffee_mug/scene.gltf',
  binderNotebook: '/assets/models/binder_notebook/scene.gltf',
  clipboard: '/assets/models/clipboard/scene.gltf',
  pottedPlant: '/assets/models/potted_plant_01/scene.gltf',
  retroPcBackup: '/assets/models/retro-pc.glb',
  deskLampBackup: '/assets/models/desk-lamp.glb',
} as const;

export const TEXTURE_PATHS = {
  deskWoodDiffuse: '/assets/textures/desk-wood-diffuse.jpg',
  deskWoodNormal: '/assets/textures/desk-wood-nor_gl.jpg',
  deskWoodRough: '/assets/textures/desk-wood-rough.jpg',
  wallDiffuse: '/assets/textures/wall-diffuse.jpg',
  wallNormal: '/assets/textures/wall-nor_gl.jpg',
  wallRough: '/assets/textures/wall-rough.jpg',
} as const;

export interface ModelCredit {
  id: string;
  title: string;
  path: string;
  author: string;
  sourceUrl: string;
  license: string;
  role: string;
}

export const MODEL_CREDITS: ModelCredit[] = [
  {
    id: 'retro_computer_setup_free',
    title: 'Retro Computer Setup (FREE)',
    path: MODEL_PATHS.retroComputerSetup,
    author: 'Brandon Westlake',
    sourceUrl: 'https://sketchfab.com/3d-models/retro-computer-setup-free-82eaf2047e0447a1bfea22482f1d1404',
    license: 'Sketchfab Standard',
    role: 'Hero beige CRT monitor, tower, keyboard & mouse',
  },
  {
    id: 'simple_office_desk_free',
    title: 'Simple Office Desk (FREE)',
    path: MODEL_PATHS.simpleOfficeDesk,
    author: 'Brandon Westlake',
    sourceUrl: 'https://sketchfab.com/3d-models/simple-office-desk-free-958136efb5bc48c6b1bf20dd444a4b84',
    license: 'Sketchfab Standard',
    role: 'Main office desk',
  },
  {
    id: 'old_leather_office_chair',
    title: 'Old leather office chair',
    path: MODEL_PATHS.oldLeatherOfficeChair,
    author: 'Timothy Ahene',
    sourceUrl: 'https://sketchfab.com/3d-models/old-leather-office-chair-5f2076e080cd48a583ee66f0ccb52b88',
    license: 'Sketchfab Standard',
    role: 'Swivel office chair beside desk',
  },
  {
    id: 'dusty_old_bookshelf_free',
    title: 'Dusty Old Bookshelf (FREE)',
    path: MODEL_PATHS.dustyOldBookshelf,
    author: 'Brandon Westlake',
    sourceUrl: 'https://sketchfab.com/3d-models/dusty-old-bookshelf-free-6c5ac2547db34c3c81b2e4808b000386',
    license: 'Sketchfab Standard',
    role: 'Background bookshelf',
  },
  {
    id: 'desk_lamp',
    title: 'Desk lamp',
    path: MODEL_PATHS.deskLamp,
    author: 'uday',
    sourceUrl: 'https://sketchfab.com/3d-models/desk-lamp-2450ec6d3ec84341b28931fe67e063ce',
    license: 'Sketchfab Standard',
    role: 'Desk lamp (warm key light source)',
  },
  {
    id: 'game_ready_-_used_coffee_mug',
    title: 'Game Ready - Used Coffee Mug',
    path: MODEL_PATHS.usedCoffeeMug,
    author: 'Allan-Jay Branscombe',
    sourceUrl: 'https://sketchfab.com/3d-models/game-ready-used-coffee-mug-f8ac4d8c789b4895a6ff5c0ed676e29e',
    license: 'Sketchfab Standard',
    role: 'Coffee mug on desk',
  },
  {
    id: 'binder_notebook',
    title: 'Binder Notebook',
    path: MODEL_PATHS.binderNotebook,
    author: 'Console Art Cybernetic',
    sourceUrl: 'https://sketchfab.com/3d-models/binder-notebook-111acd67fe81443b8c8486e27505fbe4',
    license: 'Sketchfab Standard',
    role: 'Desk binder notebook',
  },
  {
    id: 'clipboard',
    title: 'Clipboard',
    path: MODEL_PATHS.clipboard,
    author: 'Console Art Cybernetic',
    sourceUrl: 'https://sketchfab.com/3d-models/clipboard-4ddbcd71243441499bbc4e124570e736',
    license: 'Sketchfab Standard',
    role: 'Desk clipboard',
  },
  {
    id: 'potted_plant_01',
    title: 'Potted Plant 01',
    path: MODEL_PATHS.pottedPlant,
    author: 'Prince Obrymec',
    sourceUrl: 'https://sketchfab.com/3d-models/potted-plant-01-140a13be23b440d98d74d27d4c40ddd7',
    license: 'Sketchfab Standard',
    role: 'Corner potted plant',
  },
];

export function preloadAllModels(): void {
  const activeModels = [
    MODEL_PATHS.retroComputerSetup,
    MODEL_PATHS.simpleOfficeDesk,
    MODEL_PATHS.oldLeatherOfficeChair,
    MODEL_PATHS.dustyOldBookshelf,
    MODEL_PATHS.deskLamp,
    MODEL_PATHS.usedCoffeeMug,
    MODEL_PATHS.binderNotebook,
    MODEL_PATHS.clipboard,
    MODEL_PATHS.pottedPlant,
  ];
  activeModels.forEach((path) => {
    useGLTF.preload(path);
  });
  Object.values(TEXTURE_PATHS).forEach((path) => {
    useTexture.preload(path);
  });
}

export function preloadSceneModels(): void {
  preloadAllModels();
}
