import { Component, DestroyRef, inject } from '@angular/core';
import { SharedService } from '../../shared/services/shared.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './product-details.component.html',
  styleUrl: './product-details.component.scss'
})
export class ProductDetailsComponent {
  private sharedService = inject(SharedService);
  private destroyedRef = inject(DestroyRef)
  private activatedRoutes = inject(ActivatedRoute)

  productDetails: any;

  ngOnInit() {

    this.activatedRoutes.paramMap.subscribe((paramMap) => {
      const id = Number(paramMap.get('id'));
      this.sharedService.getProductDetailsById(id).pipe(takeUntilDestroyed(this.destroyedRef)).subscribe({
        next: (data) => {
          this.productDetails = data;
          console.log("data", data)
        },
        error: (err) => {
          console.log("error", err)
        }
      })

    })


  }
}
