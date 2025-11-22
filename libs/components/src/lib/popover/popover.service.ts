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
import { inject, Injectable, Injector, TemplateRef } from '@angular/core';
import { PopoverConfig } from './popover-config';
import { PopoverContainer } from './popover-container';
import { PopoverRef } from './popover-ref';

@Injectable()
export class PopoverService {
  private readonly overlay = inject(Overlay);
  private readonly injector = inject(Injector);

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
  ): PopoverContainer {
    const userInjector = config.injector || config.viewContainerRef?.injector;
    const injector = Injector.create({
      parent: userInjector || this.injector,
      providers: [{ provide: PopoverConfig, useValue: config }],
    });

    const containerPortal = new ComponentPortal(
      PopoverContainer,
      config.viewContainerRef,
      injector
    );
    const containerRef = overlay.attach(containerPortal);
    return containerRef.instance;
  }

  private attachPopoverContent<T, R>(
    componentOrTemplateRef: ComponentType<T> | TemplateRef<T>,
    popoverContainer: PopoverContainer,
    overlayRef: OverlayRef,
    config: PopoverConfig
  ): PopoverRef<T, R> {
    const popoverRef = new PopoverRef<T>(
      overlayRef,
      componentOrTemplateRef,
      config
    );
    const injector = this.createInjector(config, popoverRef, this.injector);
    if (componentOrTemplateRef instanceof TemplateRef) {
      popoverContainer.attachTemplatePortal(
        new TemplatePortal<T>(
          componentOrTemplateRef,
          null!,
          <any>{
            $implicit: config.data,
            popoverRef,
          },
          injector
        )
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
    config: PopoverConfig,
    popoverRef: PopoverRef<T>,
    fallbackInjector: Injector | undefined
  ): Injector {
    const userInjector = config.injector || config.viewContainerRef?.injector;
    return Injector.create({
      parent: userInjector || fallbackInjector,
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
