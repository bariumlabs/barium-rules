---
for: architecture
---
# Architecture

## Before reporting
- **chosen-by-the-team**: Use only the files for what the project chose: [hexagonal](hexagonal.md), [MVC](mvc.md), [modular](modular.md), [serverless](serverless.md) or [service-oriented](service-oriented.md).
- **several-together**: They can be combined, such as modules that are hexagonal inside. Judge each part by the one it follows.
- **new-code-first**: In a project still moving to an architecture, judge the code the change adds, not every old file it touches.

## Folder structure
- **project-folders**: Most architectures say which code may use which, not what folders are called. Follow the names the project uses.
- **broken-limits**: A new import that crosses a limit the architecture sets is worth reporting, even when the code works. Others will copy it.

## Skip
- **another-architecture**: Asking for a different architecture, or for one the project did not choose.
- **extra-layers**: Asking for layers the chosen architecture does not require.
