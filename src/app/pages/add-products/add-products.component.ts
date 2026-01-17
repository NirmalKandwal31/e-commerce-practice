import { CommonModule } from '@angular/common';
import { Component, DestroyRef } from '@angular/core';
import { Form, FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { SharedService } from '../../shared/services/shared.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CanComponentDeactivate } from '../../shared/guard/can-deactivate.guard';


@Component({
  selector: 'app-add-products',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './add-products.component.html',
  styleUrl: './add-products.component.scss'
})
export class AddProductsComponent implements CanComponentDeactivate {

  productForm: FormGroup | any;
  categories: any[] = [];
  isSubmittedSuccessfully = false;

  constructor(private _formBuilder: FormBuilder, private sharedService: SharedService, private destroyRef: DestroyRef) { }

  ngOnInit() {
    this.productForm = this._formBuilder.group({
      title: ['', [Validators.required]],
      description: ['', [Validators.required]],
      price: ['', [Validators.required, Validators.min(0)]],
      category: [null, [Validators.required]],
      image: ['', [Validators.required]]
    });

    this.sharedService.getCategoriesList().subscribe({
      next: (res) => {
        this.categories = res;
        console.log("Categories List:", res);
      },
      error: (err) => {
        console.error("Error fetching categories:", err);
      }
    });


  }

  inValidControl(controlName: string): boolean {
    const control = this.productForm.get(controlName);
    return control.invalid && control.touched;
  }

  onSubmit(event: Event) {
    this.isSubmittedSuccessfully = true;
    this.productForm.markAsPristine();
    event.preventDefault();
    if (this.productForm.invalid) {
      return;
    }
    this.sharedService.addProduct(this.productForm.value).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (res) => {
        console.log("Product added successfully:", res);
        this.productForm.reset();
      },
      error: (err) => {
        console.error("Error adding product:", err);
      }
    });
  }

  canDeactivate(): boolean {
    // form not created yet
    if (!this.productForm) return true;

    // if user hasn't typed anything
    if (!this.productForm.dirty) return true;

    // if already submitted successfully, allow
    if (this.isSubmittedSuccessfully) return true;

    return confirm('You have unsaved changes. Do you really want to leave?');
  }

}
