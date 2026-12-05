# 《梦亦妄生》声音资源

前三章的 86 句人物对白均使用本地生成的合成配音，旁白不朗读。男主共用同一基础声线，古代与现代主控共用另一声线，王后、阿酿各有独立声线。参考声音由 VoiceDesign 原创生成，无真人录音。人物语气由台词、标点及生成结果决定；参考克隆模式不支持单独的情绪指令。

六首配乐根据剧情重新编写，沿用 `mbti-story` 的单音采样和本地乐器渲染方法：古琴、古筝、箫笛为主，现代校园加入轻钢琴，城破和夜探保留低音与留白。每首 45–64 秒，使用 WAV 保留精确循环边界。采样来源和许可见 [CREDITS.txt](../../public/audio/music/CREDITS.txt)。

## 开发与验证

音频成品位于 `public/audio`，随 Vite 打包为静态资源。部署流程不下载模型，不需要推理服务、API 密钥或 Python。

```sh
npm ci
npm test
VITE_BASE_URL=/yume/ npm run build
npx playwright install chromium webkit
VITE_BASE_URL=/yume/ npm run test:audio-browser
```

浏览器回归覆盖首次交互解锁、独立开关、切曲、快速跳句、后台暂停、刷新保留设置、请求失败重试和部署子路径。Linux 首次安装浏览器时可使用 `npx playwright install --with-deps chromium webkit`。CI 运行同一组检查。

## 离线再生成

配音渲染需要 Apple Silicon 与 Python 3.12；音乐渲染只依赖 NumPy、SciPy。

```sh
uv venv --python 3.12 .audio-env
uv pip install --python .audio-env/bin/python -r scripts/audio/requirements.txt
HF_HOME="$PWD/.audio-models/cache" .audio-env/bin/hf download mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-4bit --local-dir .audio-models/VoiceDesign
HF_HOME="$PWD/.audio-models/cache" .audio-env/bin/hf download mlx-community/Qwen3-TTS-12Hz-1.7B-Base-4bit --local-dir .audio-models/Base
.audio-env/bin/python scripts/audio/render-voice.py
.audio-env/bin/python scripts/audio/music.py
npm run audio:check
```

`scripts/audio/voices` 保存四套固定声线的参考 WAV。渲染器只生成缺失的对白；台词修改后，新台词自动获得新编号。`--key <编号>` 可指定重做一句（可重复传入），`--seed` 可换采样种子，`--batch 1` 可逐句生成。文件编号由角色、表情编号与朗读文本共同计算，校验器会阻止缺失对白的版本通过部署流水线。

`src/views/story/data/sound.ts` 管理场景音乐及多音字朗读替换。替换只用于声音合成，不改屏幕文字。部分悬疑节点通过 `musicCue` 覆盖场景默认配乐。

可选的内容检查使用独立转写模型，报告保存在忽略的 `.audio-work` 中。转写会将同音人名写成常用词，差异需人工判断，不能直接当作配音错误。

```sh
HF_HOME="$PWD/.audio-models/cache" .audio-env/bin/hf download mlx-community/Qwen3-ASR-0.6B-8bit --local-dir .audio-models/ASR
.audio-env/bin/python scripts/audio/audit-voice.py
```

模型、Python 环境、临时检查报告均不提交。MP3、音乐 WAV、固定参考声线与采样均随仓库保存。更改台词后应生成音频并运行 `npm test`，再使用现有 GitHub Pages 流水线部署。
