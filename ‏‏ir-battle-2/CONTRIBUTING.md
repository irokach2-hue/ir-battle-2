# Contributing to IR-Battle

Thank you for your interest in contributing to IR-Battle! This document provides guidelines and instructions for contributing.

## Table of Contents
- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Coding Standards](#coding-standards)
- [Submitting Changes](#submitting-changes)
- [Bug Reports](#bug-reports)
- [Feature Requests](#feature-requests)

## Code of Conduct

- Be respectful and inclusive
- Provide constructive feedback
- Focus on what is best for the project
- Show empathy towards other contributors

## Getting Started

1. **Fork the Repository**
   ```bash
   # Fork via GitHub UI, then clone
   git clone https://github.com/YOUR_USERNAME/ir-battle.git
   cd ir-battle
   ```

2. **Set Up Development Environment**
   - Install Unity 2021.3 LTS or higher
   - Read `GETTING_STARTED.md` for setup instructions
   - Review `ARCHITECTURE.md` to understand the codebase

3. **Create a Branch**
   ```bash
   git checkout -b feature/your-feature-name
   # or
   git checkout -b fix/bug-description
   ```

## Development Workflow

### Before Making Changes

1. Check existing issues and pull requests
2. Create or comment on an issue to discuss your changes
3. Ensure you're working on the latest code:
   ```bash
   git checkout main
   git pull origin main
   ```

### Making Changes

1. **Write Clean Code**
   - Follow the coding standards below
   - Comment complex logic
   - Use meaningful variable names

2. **Test Your Changes**
   - Test in Unity Play mode
   - Verify no new errors in Console
   - Test on multiple scenarios

3. **Document Your Changes**
   - Update relevant documentation
   - Add XML comments for public APIs
   - Update TODO.md if applicable

### Commit Guidelines

Use clear, descriptive commit messages:

```bash
# Good examples
git commit -m "Add fast unit type with speed bonus"
git commit -m "Fix tower UI not updating on unit count change"
git commit -m "Refactor AIController for better readability"

# Bad examples
git commit -m "fixed stuff"
git commit -m "changes"
git commit -m "wip"
```

**Commit Message Format:**
```
<type>: <subject>

<body (optional)>

<footer (optional)>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Maintenance tasks

## Coding Standards

### C# Style Guide

1. **Naming Conventions**
   ```csharp
   // PascalCase for public members
   public class TowerController
   public void DeployUnits()
   public int UnitCount { get; set; }

   // camelCase for private fields
   private int currentHealth;
   private Tower targetTower;

   // camelCase for parameters
   public void Initialize(int startingHealth, Tower tower)

   // SCREAMING_SNAKE_CASE for constants
   private const int MAX_UNITS = 100;
   ```

2. **Code Organization**
   ```csharp
   public class Example : MonoBehaviour
   {
       // Serialized fields
       [Header("Settings")]
       [SerializeField] private int maxValue;

       // Constants
       private const float SPEED = 5f;

       // Private fields
       private int currentValue;

       // Properties
       public int CurrentValue => currentValue;

       // Unity methods
       private void Awake() { }
       private void Start() { }
       private void Update() { }

       // Public methods
       public void PublicMethod() { }

       // Private methods
       private void PrivateMethod() { }

       // Event handlers
       private void OnValueChanged() { }
   }
   ```

3. **Comments and Documentation**
   ```csharp
   /// <summary>
   /// Deploys units from this tower to the target tower
   /// </summary>
   /// <param name="target">The tower to send units to</param>
   /// <param name="count">Number of units to send</param>
   /// <returns>True if deployment was successful</returns>
   public bool DeployUnits(Tower target, int count)
   {
       // Check if we have enough units
       if (count > currentUnits)
           return false;

       // Deploy the units
       // ... implementation
       return true;
   }
   ```

4. **Best Practices**
   - Use `var` for obvious types
   - Prefer readonly when possible
   - Use null-conditional operators (`?.`)
   - Avoid deep nesting (max 3 levels)
   - Keep methods short and focused
   - Use early returns to reduce nesting

### Unity-Specific Guidelines

1. **Component References**
   ```csharp
   // Cache component references
   private Rigidbody rb;

   private void Awake()
   {
       rb = GetComponent<Rigidbody>();
   }
   ```

2. **SerializeField Usage**
   ```csharp
   // Use [SerializeField] for private fields that need Inspector access
   [SerializeField] private float speed;

   // Use [Header] to organize Inspector
   [Header("Movement")]
   [SerializeField] private float moveSpeed;
   [SerializeField] private float rotationSpeed;
   ```

3. **Performance**
   - Avoid `Find` in Update methods
   - Cache references
   - Use object pooling for frequently instantiated objects
   - Minimize allocations in Update/FixedUpdate

## Submitting Changes

### Pull Request Process

1. **Update Your Branch**
   ```bash
   git checkout main
   git pull origin main
   git checkout your-branch
   git rebase main
   ```

2. **Push Your Changes**
   ```bash
   git push origin your-branch
   ```

3. **Create Pull Request**
   - Go to GitHub and create a PR
   - Fill out the PR template
   - Link related issues
   - Add screenshots/videos if applicable

4. **PR Description Template**
   ```markdown
   ## Description
   Brief description of changes

   ## Type of Change
   - [ ] Bug fix
   - [ ] New feature
   - [ ] Breaking change
   - [ ] Documentation update

   ## Testing
   - How you tested the changes
   - Test scenarios covered

   ## Screenshots
   (if applicable)

   ## Checklist
   - [ ] Code follows style guidelines
   - [ ] Self-review completed
   - [ ] Comments added for complex code
   - [ ] Documentation updated
   - [ ] No new warnings
   - [ ] Testing completed
   ```

5. **Code Review**
   - Address review comments
   - Push updates to the same branch
   - Discuss disagreements respectfully

## Bug Reports

When reporting bugs, include:

1. **Title**: Clear, descriptive title
2. **Description**: What happened vs. what you expected
3. **Steps to Reproduce**:
   1. Step one
   2. Step two
   3. etc.
4. **Environment**:
   - Unity version
   - Operating system
   - Build settings
5. **Screenshots/Videos**: If applicable
6. **Console Errors**: Copy any error messages

**Example:**
```markdown
**Bug**: Units get stuck between towers

**Expected**: Units should move smoothly to target tower

**Steps to Reproduce**:
1. Deploy 10 units from Tower A to Tower B
2. Immediately deploy 10 units from Tower C to Tower B
3. Units collide and stop moving

**Environment**:
- Unity 2021.3.5f1
- Windows 11
- Standalone build

**Console Errors**:
NullReferenceException: Object reference not set...
```

## Feature Requests

When requesting features:

1. **Clear Description**: What feature you want
2. **Use Case**: Why you need it
3. **Proposed Solution**: How you envision it working
4. **Alternatives**: Other approaches you considered
5. **Additional Context**: Screenshots, mockups, etc.

## Questions?

- Open an issue with the `question` label
- Check existing documentation first
- Be specific about what you need help with

## Recognition

Contributors will be recognized in:
- README.md contributors section
- Release notes
- In-game credits (for significant contributions)

Thank you for contributing to IR-Battle!
