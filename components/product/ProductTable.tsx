import Image from "next/image";

import Food from "@/types/Food";

export default function ProductTable({ foods }: { foods: Food[] }) {

  return (
    <>
      <div className="mt-8 flex flex-col">
        <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
            <div className="overflow-hidden">
              <table className="min-w-full divide-y divide-gray-300">
                <thead className="bg-gray-50 border-b shadow-sm">
                  <tr>
                    <th
                      scope="col"
                      className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
                    >
                      Items
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                    >
                      Quantity
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                    >
                      Price(₦)
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                    >
                      In stock
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white py-4">
                  {foods.map((food) => (
                    <tr key={food._id}>
                      <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm sm:pl-6">
                        <div className="flex items-center">
                          <div className="h-10 w-10 flex-shrink-0">
                            {food.image ? (
                              <Image
                                className="h-10 w-10 rounded-full"
                                src={food.image}
                                alt=""
                                width={100}
                                height={100}
                              />
                            ) : (
                              // No image (e.g. synced without one) — show a neutral
                              // placeholder instead of an empty <Image src=""> which
                              // Next.js errors on and re-downloads the page.
                              <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-400 text-xs font-bold">
                                {food.name?.charAt(0)?.toUpperCase() ?? "?"}
                              </div>
                            )}
                          </div>
                          <div className="ml-4">
                            <p className="font-bold text-secondary">
                              {food.name}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                        <p className="">{food.quantity}</p>
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                        <p>{food.price.toLocaleString()}</p>
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                        {food.inStock ? (
                          <span className="text-[#01A920] bg-[#DDFFFC] rounded-md p-1 text-xs">
                            True
                          </span>
                        ) : (
                          <span className="text-[#FD0002] bg-[#F5E6E8] rounded-md p-1 text-xs">
                            False
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
