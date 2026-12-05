# Open WSL and SSH Projects from Windows Search

I work with multiple development and operations projects. Some are in WSL, others are on remote machines accessed via SSH. Different types of projects also use different IDE profiles.

I use Windows desktop shortcuts to make project switching simpler. Instead of opening an IDE first and then selecting a profile and a remote workspace, I search for the project name and open it directly.

## How I organize it

- **Name shortcuts after projects.** I use `<project-name>.<profile>.lnk` and keep the shortcuts on my desktop. I find them through Windows Search or PowerToys Command Palette.
- **Put the launch arguments in the shortcut.** Each shortcut specifies the IDE profile, remote environment, and project path.
- **Reuse profiles across similar projects.** For example, Nuxt and Spring Boot have their own profiles, with suitable extensions and settings. Project-specific AI agent rules stay in the repository.

## Example

Search for `demo-frontend` and select `demo-frontend.Nuxt`.

The shortcut points to `Cursor.exe` with these arguments:

```text
--profile "Nuxt" --remote wsl+Ubuntu /home/dev/workspace/demo-frontend
```

This opens the project in WSL Ubuntu using the Nuxt profile. The path, distribution name, and profile are examples; adjust them for your own environment.

I use the same general approach for SSH projects, with the appropriate remote connection and project path.

## Why I keep doing this

This approach relies mostly on built-in Windows features and existing IDE capabilities. No custom launcher or additional project management tool is needed.

There is some initial setup, and each new project needs a shortcut. But the more projects I manage and the more often I switch between them, the more useful this becomes.

The idea is simple: deal with the complexity during setup, so that starting work becomes a matter of searching for a project name.
