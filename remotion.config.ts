import { Config } from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
Config.setDisableSharedMemoryCapture(true);
Config.setChromiumFlags({
  'disable-gpu': true,
});
