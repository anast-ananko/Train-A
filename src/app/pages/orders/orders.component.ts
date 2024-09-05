import { DatePipe, CurrencyPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
} from '@angular/core';
import {
  TuiButton,
  TuiExpand,
  TuiDialogService,
  TuiIcon,
  TuiAlertService,
} from '@taiga-ui/core';
import type { TuiConfirmData } from '@taiga-ui/kit';
import { TUI_CONFIRM } from '@taiga-ui/kit';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  Carriage,
  EnrichedOrder,
  Order,
  Segments,
  User,
} from '../../shared/models/order.model';
import { Store } from '../../store/store';
import { FetchClient } from '../../core/services/fetch/fetchClient.service';
import { OrderService } from '../../core/services/orders/orders.service';
import { transformOrders } from './orders-helpers';
import { IndexDBService } from '../admin/stations/service/indexDB.service';
import { UserOrder } from '../admin/stations/stations.model';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [DatePipe, TuiButton, TuiExpand, CurrencyPipe, TuiIcon],
  templateUrl: './orders.component.html',
  styleUrl: './orders.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrdersComponent implements OnInit {
  private readonly dialogs = inject(TuiDialogService);

  protected expanded = false;
  expandedOrder: { [key: number]: boolean } = {};

  private readonly indexDBService = inject(IndexDBService);
  readonly fetchClient = inject(FetchClient);
  readonly orderService = inject(OrderService);
  readonly store = inject(Store);
  private readonly destroyRef = inject(DestroyRef);
  private readonly alerts = inject(TuiAlertService);

  users: User[] = [];
  usersWithOrders = computed(() => this.store.usersWithOrders());
  usersWithOrdersAreEmpty = false;
  private meOrders: UserOrder[] = [];
  private allOrders: { [userId: string]: UserOrder[] } = {};

  ngOnInit(): void {
    const meEmail = this.store.userData().email || '-';
    if (this.store.userData().role === 'manager') {
      Promise.all([
        this.orderService.getUsers().then((users) => users.data || []),
        this.orderService
          .fetchAllOrders()
          .then((response) => response.data || []),
        this.orderService
          .fetchCarriages()
          .then((response) => response.data || []),
        this.indexDBService.readAllOrders().then((data) => {
          this.allOrders = data;
        }),
      ])
        .then(([users, ordersFromApi, carriages]) => {
          this.users = users;
          return this.enrichOrders(ordersFromApi, carriages);
        })
        .then((enrichedOrders: EnrichedOrder[]) => {
          enrichedOrders.forEach((enrich) => {
            const usrName = this.users.find((u) => u.id === enrich.userId);
            if (usrName) {
              const ordrs = this.allOrders[usrName.email];
              if (ordrs) {
                const ord = ordrs.find((v) => v.rideId === enrich.rideId);
                if (ord) enrich.price = ord.price;
              }
            }
          });
          this.store.updateUsersWithOrders(
            this.users.map((user) => ({
              ...user,
              orders: enrichedOrders
                .filter((order) => order.userId === user.id)
                .sort((a, b) => {
                  const timeA = a.userSegments[0].time[0];
                  const timeB = b.userSegments[0].time[0];
                  return timeA.localeCompare(timeB);
                }),
            })),
          );
        })
        .then(() => {
          this.usersWithOrdersAreEmpty = this.usersWithOrders().every(
            (user) => user.orders.length === 0,
          );
        });
    } else if (this.store.userData().role === 'user') {
      Promise.all([
        this.orderService
          .fetchUserOrders()
          .then((response) => response.data || []),
        this.orderService
          .fetchCarriages()
          .then((response) => response.data || []),
        this.indexDBService.readOrder(meEmail).then((data) => {
          this.meOrders = data;
        }),
      ])
        .then(([ordersFromApi, carriages]) => {
          return this.enrichOrders(ordersFromApi, carriages);
        })
        .then((enrichedOrders: EnrichedOrder[]) => {
          enrichedOrders.forEach((enrich) => {
            if (!enrich.price) {
              const ord = this.meOrders.find((v) => v.rideId === enrich.rideId);
              if (ord) enrich.price = ord.price;
            }
          });
          this.store.updateUsersWithOrders(
            enrichedOrders.length
              ? [
                  {
                    id: enrichedOrders[0].userId,
                    email: this.store.userData().email || '',
                    name: this.store.userData().name || null,
                    role: this.store.userData().role || 'user',
                    orders: enrichedOrders.sort((a, b) => {
                      const timeA = a.userSegments[0].time[0];
                      const timeB = b.userSegments[0].time[0];
                      return timeA.localeCompare(timeB);
                    }),
                  },
                ]
              : [],
          );
        });
    }
  }

  protected toggle(orderId: number): void {
    this.expandedOrder[orderId] = !this.expandedOrder[orderId];
  }

  isExpanded(orderId: number): boolean {
    return !!this.expandedOrder[orderId];
  }

  calculateTripDuration(segments: Segments[]): string {
    const departureTime = new Date(segments[0].time[0]);
    const arrivalTime = new Date(segments[segments.length - 1].time[1]);
    const duration = +arrivalTime - +departureTime;
    const hours = Math.floor(duration / (1000 * 60 * 60));
    const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  }

  protected onCancelClick(orderId: number, userName: string | null): void {
    const data: TuiConfirmData = {
      appearance: 'accent',
      content:
        this.store.userData().role === 'manager'
          ? `Order details:<br>User Name: ${userName}, order id: ${orderId} `
          : '',
      yes: 'Yes, I want to cancel the order',
      no: 'Return to the orders page',
    };

    this.dialogs
      .open<boolean>(TUI_CONFIRM, {
        label: 'Are you sure you want to cancel this order',
        size: 's',
        data,
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((response) => {
        if (response === true) {
          this.onCancel(orderId);
        }
      });
  }

  protected showNotification(): void {
    this.alerts
      .open('Order was successfully canceled!', {
        appearance: 'accent',
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  onCancel(orderId: number): void {
    this.orderService
      .deleteOrder(orderId)
      .then((response) => console.log(response))
      .then(() => {
        this.showNotification();
        this.store.updateOrderStatus(
          this.store.userData().role === 'manager' ? 'rejected' : 'canceled',
          orderId,
        );
      });
  }

  private async enrichOrders(
    orders: Order[],
    carriages: Carriage[],
  ): Promise<EnrichedOrder[]> {
    const response = await this.orderService.fetchStations();
    const stations = response.data || [];
    return transformOrders(orders, stations, carriages);
  }

  // onClick(): void {
  //   //  ----- STATIONS--------
  //   // this.fetchClient
  //   //   .fetch('/api/station')
  //   //   .then((response) => console.log('STATIONS', response));
  //   //  ----- CARRIAGES--------
  //   // this.orderService
  //   //   .fetchCarriages()
  //   //   .then((response) => console.log(response.data));
  //   //  ----- ROUTES--------
  //   // this.fetchClient
  //   //   .fetch('/api/route')
  //   //   .then((response) => console.log('ROUTES', response.data));
  //   // this.fetchClient
  //   //   .fetch('/api/route/1')
  //   //   .then((response) => console.log(response.data));
  //   // .................................//
  //   // const body = {
  //   //   rideId: 1,
  //   //   seat: 25,
  //   //   stationStart: 28,
  //   //   stationEnd: 24,
  //   // };
  //   // this.fetchClient
  //   //   .fetch('/api/order', {
  //   //     method: 'POST',
  //   //     body: body,
  //   //   })
  //   //   .then((response) => response.data)
  //   //   .then((data) => console.log(data));
  // }
}
