# SillyTavern Custom OpenAI-Compatible Models

Adds a small editor for custom model IDs to SillyTavern's `Custom (OpenAI-compatible)` chat completion source.

This is useful when an OpenAI-compatible reverse proxy accepts models that SillyTavern cannot fetch from `/v1/models`, or when the available model list is hardcoded/incomplete.

## What it does

- Injects custom model IDs into:
  - `#custom_model_id`
  - `#model_custom_select`
  - `#model_custom_select_fill`
- Stores the custom model list in SillyTavern extension settings.
- Adds an edit button next to the Custom OpenAI-compatible model field.
- Defaults to:

```text
claude-opus-4-8
```

## Install

Publish this folder as a GitHub repository, then install it from SillyTavern:

1. Open SillyTavern.
2. Go to Extensions.
3. Install extension from Git URL.
4. Paste your repository URL.
5. Reload SillyTavern.

## Use

1. API: `Chat Completion`
2. Chat Completion Source: `Custom (OpenAI-compatible)`
3. Custom Endpoint example:

```text
http://host.docker.internal:8050/v1
```

4. Click the edit button beside the model field.
5. Add one model ID per line.
6. Select or type the model ID.

## Notes

This extension does not change API keys, request headers, reverse proxy behavior, or `/v1/models` responses. It only makes SillyTavern treat manually supplied Custom OpenAI-compatible model IDs as selectable/persistent UI options.
# sillytavern-custom-openai-models
