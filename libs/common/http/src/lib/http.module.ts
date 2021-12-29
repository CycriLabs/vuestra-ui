import { HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { HttpConfiguration } from './configuration';
import { HttpClientService } from './http-client.service';

@NgModule({
  imports: [HttpClientModule],
  providers: [HttpConfiguration, HttpClientService],
})
export class HttpModule {}
