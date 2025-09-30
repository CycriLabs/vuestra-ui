import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';

// TODO: rework using components from the ui-lib
@Component({
  selector: 'welcome-shell',
  template: `
    <div class="welcome-container">
      <header class="welcome-header">
        <h1>Welcome to EAM Component Library</h1>
        <p>Explore our collection of reusable Angular components</p>
      </header>

      <main class="welcome-content">
        <section class="features-grid">
          <div class="feature-card">
            <h3>Modern Components</h3>
            <p>Built with Angular standalone components and signals</p>
          </div>

          <div class="feature-card">
            <h3>TypeScript First</h3>
            <p>Fully typed components with excellent IntelliSense support</p>
          </div>

          <div class="feature-card">
            <h3>Accessible</h3>
            <p>Following WCAG guidelines for inclusive web experiences</p>
          </div>

          <div class="feature-card">
            <h3>Performant</h3>
            <p>Optimized for speed with OnPush change detection</p>
          </div>
        </section>

        <section class="getting-started">
          <h2>Getting Started</h2>
          <p>
            Browse the component library to see examples and documentation for
            each component.
          </p>
          <button
            class="getting-started-button"
            type="button"
            (click)="navigateToDocumentation()"
          >
            View Documentation
          </button>
        </section>
      </main>
    </div>
  `,
  styles: `
    .welcome-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 2rem;
    }

    .welcome-header {
      text-align: center;
      margin-bottom: 3rem;
    }

    .welcome-header h1 {
      font-size: 2.5rem;
      margin-bottom: 1rem;
      color: #333;
    }

    .welcome-header p {
      font-size: 1.2rem;
      color: #666;
    }

    .features-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 2rem;
      margin-bottom: 3rem;
    }

    .feature-card {
      padding: 2rem;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      background: #fff;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    .feature-card h3 {
      margin-bottom: 1rem;
      color: #333;
    }

    .feature-card p {
      color: #666;
      line-height: 1.6;
    }

    .getting-started {
      text-align: center;
      padding: 2rem;
      background: #f5f5f5;
      border-radius: 8px;
    }

    .getting-started h2 {
      margin-bottom: 1rem;
      color: #333;
    }

    .getting-started p {
      color: #666;
      font-size: 1.1rem;
      margin-bottom: 1.5rem;
    }

    .getting-started-button {
      background: #007acc;
      color: white;
      border: none;
      padding: 0.75rem 1.5rem;
      border-radius: 4px;
      font-size: 1rem;
      cursor: pointer;
      transition: background-color 0.2s;
    }

    .getting-started-button:hover {
      background: #005a9e;
    }

    .getting-started-button:focus {
      outline: 2px solid #007acc;
      outline-offset: 2px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WelcomeShell {
  private readonly router = inject(Router);

  navigateToDocumentation(): void {
    this.router.navigate(['documentation']);
  }
}
