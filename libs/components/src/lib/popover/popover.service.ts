import {
  ConnectionPositionPair,
  Overlay,
  OverlayConfig,
  OverlayRef,
  PositionStrategy,
} from '@angular/cdk/overlay';
import {
  ComponentPortal,
  ComponentType,
  TemplatePortal,
} from '@angular/cdk/portal';
import { Injectable, Injector, TemplateRef } from '@angular/core';
import { PopoverConfig } from './popover-config';
import { PopoverContainerComponent } from './popover-container.component';
import { PopoverRef } from './popover-ref';

@Injectable()
export class PopoverService {
  constructor(
    private readonly overlay: Overlay,
    private readonly injector: Injector
  ) {}

  open<T, D = any, R = any>(
    componentOrTemplateRef: ComponentType<T> | TemplateRef<T>,
    origin: Element,
    config?: PopoverConfig<D>
  ): PopoverRef<T, R> {
    config = applyConfigDefaults(config, new PopoverConfig());
    const overlayRef = this.createOverlay(origin, config);
    const popoverContainer = this.attachPopoverContainer(overlayRef, config);
    const popoverRef = this.attachPopoverContent<T, R>(
      componentOrTemplateRef,
      popoverContainer,
      overlayRef,
      config
    );
    return popoverRef;
  }

  private createOverlay(origin: Element, config: PopoverConfig) {
    const overlayConfig = this.getOverlayConfig(origin, config);
    return this.overlay.create(overlayConfig);
  }

  private getOverlayConfig(
    origin: Element,
    config: PopoverConfig
  ): OverlayConfig {
    const state = new OverlayConfig({
      width: config.width,
      height: config.height,
      hasBackdrop: config.hasBackdrop,
      panelClass: config.panelClass,
      backdropClass: 'popover-backdrop',
      positionStrategy: this.getOverlayPosition(
        origin,
        config.withPush,
        config.position
      ),
      scrollStrategy: this.overlay.scrollStrategies.reposition(),
    });

    return state;
  }

  private getOverlayPosition(
    origin: Element,
    withPush?: boolean,
    position?: ConnectionPositionPair[]
  ): PositionStrategy {
    return this.overlay
      .position()
      .flexibleConnectedTo(origin)
      .withPositions(position ? position : this.getPositions())
      .withPush(withPush);
  }

  private getPositions(): ConnectionPositionPair[] {
    return [
      {
        originX: 'center',
        originY: 'top',
        overlayX: 'center',
        overlayY: 'bottom',
      },
      {
        originX: 'center',
        originY: 'bottom',
        overlayX: 'center',
        overlayY: 'top',
      },
    ];
  }

  private attachPopoverContainer(
    overlay: OverlayRef,
    config: PopoverConfig
  ): PopoverContainerComponent {
    const injector = Injector.create({
      parent: this.injector,
      providers: [{ provide: PopoverConfig, useValue: config }],
    });

    const containerPortal = new ComponentPortal(
      PopoverContainerComponent,
      config.viewContainerRef,
      injector
    );
    const containerRef = overlay.attach(containerPortal);
    return containerRef.instance;
  }

  private attachPopoverContent<T, R>(
    componentOrTemplateRef: ComponentType<T> | TemplateRef<T>,
    popoverContainer: PopoverContainerComponent,
    overlayRef: OverlayRef,
    config: PopoverConfig
  ): PopoverRef<T, R> {
    const popoverRef = new PopoverRef<T>(
      overlayRef,
      componentOrTemplateRef,
      config
    );
    const injector = this.createInjector(popoverRef, this.injector);
    if (componentOrTemplateRef instanceof TemplateRef) {
      popoverContainer.attachTemplatePortal(
        new TemplatePortal<T>(componentOrTemplateRef, null!, <any>{
          $implicit: config.data,
          popoverRef,
        })
      );
    } else {
      const contentRef = popoverContainer.attachComponentPortal<T>(
        new ComponentPortal(componentOrTemplateRef, null, injector)
      );
      popoverRef.componentInstance = contentRef.instance;
    }
    return popoverRef;
  }

  private createInjector<T>(
    popoverRef: PopoverRef<T>,
    injector: Injector
  ): Injector {
    return Injector.create({
      parent: injector,
      providers: [{ provide: PopoverRef, useValue: popoverRef }],
    });
  }
}

function applyConfigDefaults(
  config?: PopoverConfig,
  defaultOptions?: PopoverConfig
): PopoverConfig {
  return { ...defaultOptions, ...config };
}
